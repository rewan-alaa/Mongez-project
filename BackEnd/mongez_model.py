"""
Mongez — AI Recommendation Engine
===================================
Phase 1: SVM Classification  → Filter trusted/recommended technicians
Phase 2: Weighted Ranking     → Sort by location + service + price + rating
"""

import pandas as pd
import numpy as np
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix
import warnings
warnings.filterwarnings("ignore")


# ─────────────────────────────────────────────
# 1. Load Data
# ─────────────────────────────────────────────

df = pd.read_csv("4_5769485257262768691.csv")

print("=" * 55)
print("       Mongez — AI Recommendation Engine")
print("=" * 55)
print(f"Total technicians in database : {len(df)}")
print(f"Currently available           : {df['is_available'].sum()}")
print(f"Recommended technicians (1)   : {df['label_recommended'].sum()}")
print("=" * 55)


# ─────────────────────────────────────────────
# 2. Prepare Data for SVM
# ─────────────────────────────────────────────

# Prerequisite: technician must be available before entering the model
available_df = df[df["is_available"] == 1].copy().reset_index(drop=True)

# Features the model learns from
FEATURES = [
    "rating",
    "completed_jobs",
    "complaints_count",
    "years_experience",
    "price_per_hour_egp",
]

X = available_df[FEATURES]
y = available_df["label_recommended"]

# Split: 80% training, 20% testing
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Normalize features (required for SVM)
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)


# ─────────────────────────────────────────────
# 3. Train SVM Model
# ─────────────────────────────────────────────

# class_weight='balanced' handles the Class Imbalance (24% vs 76%)
svm_model = SVC(
    kernel="rbf",
    C=1.0,
    gamma="scale",
    class_weight="balanced",
    probability=True,   # needed to get confidence scores per technician
    random_state=42,
)

svm_model.fit(X_train_scaled, y_train)

# Evaluate the model
y_pred = svm_model.predict(X_test_scaled)

print("\n📊 SVM Model Evaluation Results:")
print("-" * 45)
print(classification_report(y_test, y_pred, target_names=["Not Recommended", "Recommended"]))
print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))


# ─────────────────────────────────────────────
# 4. Weighted Ranking Formula
# ─────────────────────────────────────────────

# Weights: Location 1/3 | Service 1/3 | Price 1/6 | Rating 1/6
WEIGHTS = {
    "location" : 1/3,
    "service"  : 1/3,
    "price"    : 1/6,
    "rating"   : 1/6,
}

# Normalization constants derived from the actual dataset
PRICE_MIN  = 50
PRICE_MAX  = 400
RATING_MIN = 2.0
RATING_MAX = 5.0


def normalize_price(price: float) -> float:
    """Cheaper technicians get a higher score — so we invert the scale."""
    return 1 - (price - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)


def normalize_rating(rating: float) -> float:
    """Normalize rating to a 0-1 scale."""
    return (rating - RATING_MIN) / (RATING_MAX - RATING_MIN)


def calculate_ranking_score(row: pd.Series, client_area: str, client_service: str) -> float:
    """
    Compute the final weighted score for a single technician.

    Parameters:
        row            : One technician row from the DataFrame
        client_area    : The area the client is located in
        client_service : The service the client needs

    Returns:
        Float score between 0 and 1
    """
    location_score = 1.0 if row["area"] == client_area else 0.0
    service_score  = 1.0 if row["service_type"] == client_service else 0.0
    price_score    = normalize_price(row["price_per_hour_egp"])
    rating_score   = normalize_rating(row["rating"])

    final_score = (
        WEIGHTS["location"] * location_score
        + WEIGHTS["service"] * service_score
        + WEIGHTS["price"]   * price_score
        + WEIGHTS["rating"]  * rating_score
    )
    return round(final_score, 4)


# ─────────────────────────────────────────────
# 5. Main Function — find_best_technicians
# ─────────────────────────────────────────────

def find_best_technicians(client_area: str, client_service: str, top_n: int = 5) -> pd.DataFrame:
    """
    Full pipeline combining both phases:
      1. SVM filters trusted available technicians
      2. Weighted Ranking sorts them by location + service + price + rating

    Parameters:
        client_area    : Area where the client is located  (e.g. "Maadi")
        client_service : Service the client needs          (e.g. "Plumbing")
        top_n          : Number of technicians to return   (default: 5)

    Returns:
        DataFrame of the best technicians, ranked highest to lowest
    """

    print(f"\n{'='*55}")
    print(f"  🔍 Client Search")
    print(f"  Area    : {client_area}")
    print(f"  Service : {client_service}")
    print(f"{'='*55}")

    # ── Phase 1: Filter available technicians ──────────
    pool = df[df["is_available"] == 1].copy().reset_index(drop=True)
    print(f"\n[1] Available technicians right now : {len(pool)}")

    if pool.empty:
        print("WARNING: No technicians are currently available.")
        return pd.DataFrame()

    # ── Phase 2: SVM Classification ────────────────────
    X_pool        = pool[FEATURES]
    X_pool_scaled = scaler.transform(X_pool)

    pool["svm_prediction"] = svm_model.predict(X_pool_scaled)
    pool["svm_confidence"] = svm_model.predict_proba(X_pool_scaled)[:, 1]

    recommended = pool[pool["svm_prediction"] == 1].copy().reset_index(drop=True)
    print(f"[2] After SVM filtering (trusted)  : {len(recommended)}")

    # Fallback: if SVM finds no trusted technicians, fall back to all available
    if recommended.empty:
        print("WARNING: SVM found no trusted technicians — showing best available instead.")
        recommended = pool.copy()

    # ── Phase 3: Weighted Ranking ───────────────────────
    recommended["ranking_score"] = recommended.apply(
        lambda row: calculate_ranking_score(row, client_area, client_service),
        axis=1,
    )

    # Tiebreaker: equal scores → higher SVM confidence goes first
    results = (
        recommended
        .sort_values(["ranking_score", "svm_confidence"], ascending=[False, False])
        .head(top_n)
        .reset_index(drop=True)
    )

    results.index += 1  # start ranking from 1, not 0

    # ── Display Results ─────────────────────────────────
    display_cols = [
        "name", "service_type", "area",
        "rating", "price_per_hour_egp",
        "completed_jobs", "years_experience",
        "ranking_score",
    ]

    print(f"\n🏆 Top {top_n} technicians for the client:\n")
    print(results[display_cols].to_string())
    print(f"\n{'='*55}")

    return results[display_cols]


# ─────────────────────────────────────────────
# 6. Example Queries
# ─────────────────────────────────────────────

if __name__ == "__main__":

    # Example 1: Client in Maadi needs a plumber
    result1 = find_best_technicians(
        client_area    = "Maadi",
        client_service = "Plumbing",
        top_n          = 5,
    )

    # Example 2: Client in Zamalek needs an electrician
    result2 = find_best_technicians(
        client_area    = "Zamalek",
        client_service = "Electrical",
        top_n          = 5,
    )

    # Example 3: Client in Nasr City needs AC repair
    result3 = find_best_technicians(
        client_area    = "Nasr City",
        client_service = "AC Repair",
        top_n          = 5,
    )
