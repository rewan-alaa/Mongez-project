const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const userController = require("../controllers/userController");
const workerController = require("../controllers/workerController");
const reportController = require("../controllers/reportController");

router.get("/bookings", auth, role("user"), userController.getMyBookings);
router.get(
  "/available-services",
  auth,
  role("user"),
  reportController.availableServices,
);

router.get("/test-workers", async (req, res) => {
  const Worker = require("../models/Worker");

  const count = await Worker.countDocuments({ isApproved: true });
  const workers = await Worker.find({ isApproved: true })
    .limit(5)
    .populate("user", "name location email role");

  res.json({
    count,
    sampleWorkers: workers.map((w) => ({
      id: w._id,
      services: w.services,
      isApproved: w.isApproved,
      pricePerService: w.pricePerService,
      experienceYears: w.experienceYears,
      rating: w.rating,
      availability: w.availability,
      user: w.user
        ? {
            name: w.user.name,
            location: w.user.location,
            email: w.user.email,
            role: w.user.role,
          }
        : null,
    })),
  });
});

router.get(
  "/available-workers",
  workerController.getAvailableWorkers,
);

module.exports = router;
