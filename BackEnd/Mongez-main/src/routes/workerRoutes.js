const express = require("express");
const router = express.Router();
const axios = require("axios");
const Worker = require("../models/Worker");
const User = require("../models/User");
const workerController = require("../controllers/workerController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

router.post("/ai-recommend", async (req, res) => {
  try {
    const { area, service, top_n } = req.body;

    if (!area || !service) {
      return res.status(400).json({ error: "area and service are required." });
    }

    const flaskResponse = await axios.post("http://localhost:5000/recommend", {
      area,
      service,
      top_n: top_n || 5,
    });

    const technicians = flaskResponse.data.technicians || [];

    // ✅ Exact match على الـ technician_id في الـ email
    const allUsers = await User.find({ role: 'worker' }).select('_id email').lean();

    // بنبني map: technician_id → user _id
    const techIdToUserId = {};
    allUsers.forEach((u) => {
      // email format: worker_TECH-XXXX_N@mongez.com
      const match = u.email.match(/^worker_(TECH-\d+)_\d+@mongez\.com$/);
      if (match) {
        techIdToUserId[match[1]] = u._id;
      }
    });

    // بنبني map: user _id → worker _id
    const allWorkers = await Worker.find().select('_id user').lean();
    const userIdToWorkerId = {};
    allWorkers.forEach((w) => {
      userIdToWorkerId[w.user.toString()] = w._id;
    });

    const enriched = technicians.map((tech) => {
      const userId = techIdToUserId[tech.technician_id];
      const workerId = userId ? userIdToWorkerId[userId.toString()] : null;
      return {
        ...tech,
        _id: workerId || null,
      };
    });

    console.log("=== Enriched sample (first 3) ===");
    enriched.slice(0, 3).forEach(e =>
      console.log("  technician_id:", e.technician_id, "| _id:", e._id)
    );

    res.json({
      ...flaskResponse.data,
      technicians: enriched,
    });

  } catch (err) {
    if (err.response?.data?.error) {
      return res.status(400).json({ error: err.response.data.error });
    }
    res.status(500).json({ error: "AI service unavailable. " + err.message });
  }
});

router.get("/", workerController.getAvailableWorkers);
router.get("/:id", workerController.getWorkerById);

router.use(authMiddleware);
router.use(roleMiddleware("worker"));

router.post("/profile", workerController.createProfile);
router.get("/profile", workerController.getMyProfile);
router.get("/reviews", workerController.getMyReviews);
router.patch("/profile", workerController.updateProfile);
router.patch("/availability", workerController.setAvailability);
router.get("/earnings", workerController.getEarnings);
router.get("/worker-history", workerController.workHistory);

module.exports = router;