"""
Mongez — Flask API
===================
Receives client area + service from Node.js
Returns top recommended technicians as JSON
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import warnings
warnings.filterwarnings("ignore")


app = Flask(__name__)
CORS(app)  # allows Node.js to call this API


# ─────────────────────────────────────────────
# Load & Train Model on Startup
# ─────────────────────────────────────────────

df = pd.read_csv("4_5769485257262768691.csv")

FEATURES = [
    "rating",
    "completed_jobs",
    "complaints_count",
    "years_experience",
    "price_per_hour_egp",
]

available_df = df[df["is_available"] == 1].copy().reset_index(drop=True)

X = available_df[FEATURES]
y = available_df["label_recommended"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)

svm_model = SVC(
    kernel="rbf",
    C=1.0,
    gamma="scale",
    class_weight="balanced",
    probability=True,
    random_state=42,
)
svm_model.fit(X_train_scaled, y_train)

print("✅ Mongez AI model loaded and ready.")


# ─────────────────────────────────────────────
# Ranking Helpers
# ─────────────────────────────────────────────

WEIGHTS    = {"location": 1/3, "service": 1/3, "price": 1/6, "rating": 1/6}
PRICE_MIN  = 50
PRICE_MAX  = 400
RATING_MIN = 2.0
RATING_MAX = 5.0


def normalize_price(price):
    return 1 - (price - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)


def normalize_rating(rating):
    return (rating - RATING_MIN) / (RATING_MAX - RATING_MIN)


def calculate_ranking_score(row, client_area, client_service):
    location_score = 1.0 if (client_area == "All" or row["area"] == client_area) else 0.0
    service_score  = 1.0 if (client_service == "All" or row["service_type"] == client_service) else 0.0
    price_score    = normalize_price(row["price_per_hour_egp"])
    rating_score   = normalize_rating(row["rating"])

    return round(
        WEIGHTS["location"] * location_score
        + WEIGHTS["service"] * service_score
        + WEIGHTS["price"]   * price_score
        + WEIGHTS["rating"]  * rating_score,
        4,
    )


# ─────────────────────────────────────────────
# Routes
# ─────────────────────────────────────────────

@app.route("/recommend", methods=["POST"])
def recommend():
    """
    Expects JSON body:
        { "area": "Maadi", "service": "Plumbing", "top_n": 5 }
        or
        { "area": "All", "service": "All", "top_n": 50 }

    Returns JSON:
        { "count": 5, "technicians": [ {...}, ... ] }
    """
    body = request.get_json()

    # ── Validate input ──────────────────────────
    client_area    = body.get("area", "").strip()
    client_service = body.get("service", "").strip()
    top_n          = int(body.get("top_n", 5))

    if not client_area or not client_service:
        return jsonify({"error": "Both 'area' and 'service' are required."}), 400

    valid_areas    = df["area"].unique().tolist()
    valid_services = df["service_type"].unique().tolist()

    # Validate only if not "All"
    if client_area != "All" and client_area not in valid_areas:
        return jsonify({"error": f"Invalid area. Choose from: {valid_areas}"}), 400

    if client_service != "All" and client_service not in valid_services:
        return jsonify({"error": f"Invalid service. Choose from: {valid_services}"}), 400

    # ── Phase 1: Filter available technicians ──
    pool = df[df["is_available"] == 1].copy().reset_index(drop=True)

    # Filter by area if not "All"
    if client_area != "All":
        pool = pool[pool["area"] == client_area].reset_index(drop=True)

    # Filter by service if not "All"
    if client_service != "All":
        pool = pool[pool["service_type"] == client_service].reset_index(drop=True)

    if pool.empty:
        return jsonify({"error": "No technicians are currently available."}), 503

    # ── Phase 2: SVM Classification ────────────
    X_pool        = pool[FEATURES]
    X_pool_scaled = scaler.transform(X_pool)

    pool["svm_prediction"] = svm_model.predict(X_pool_scaled)
    pool["svm_confidence"] = svm_model.predict_proba(X_pool_scaled)[:, 1]

    recommended = pool[pool["svm_prediction"] == 1].copy().reset_index(drop=True)

    # Fallback if SVM finds no trusted technicians
    if recommended.empty:
        recommended = pool.copy()

    # ── Phase 3: Weighted Ranking ───────────────
    recommended["ranking_score"] = recommended.apply(
        lambda row: calculate_ranking_score(row, client_area, client_service),
        axis=1,
    )

    results = (
        recommended
        .sort_values(["ranking_score", "svm_confidence"], ascending=[False, False])
        .head(top_n)
        .reset_index(drop=True)
    )

    # ── Build response ──────────────────────────
    output_cols = [
        "technician_id", "name", "phone_number",
        "service_type", "area", "rating",
        "price_per_hour_egp", "completed_jobs",
        "years_experience", "description", "ranking_score",
    ]

    technicians = results[output_cols].to_dict(orient="records")

    return jsonify({
        "count"       : len(technicians),
        "area"        : client_area,
        "service"     : client_service,
        "technicians" : technicians,
    })


@app.route("/health", methods=["GET"])
def health():
    """Quick check to confirm the API is running."""
    return jsonify({"status": "ok", "message": "Mongez API is running."})


# ─────────────────────────────────────────────
# Run
# ─────────────────────────────────────────────

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)