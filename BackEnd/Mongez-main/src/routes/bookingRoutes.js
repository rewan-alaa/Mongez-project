const express = require("express");
const { body, param } = require("express-validator");
const mongoose = require("mongoose");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const workerOnly = require("../middlewares/workerMiddleware");
const validateRequest = require("../middlewares/validateRequest");

// ✅ User يشوف الـ bookings بتاعته
router.get(
  "/my",
  authMiddleware,
  roleMiddleware("user"),
  bookingController.getMyBookings,
);

// User creates booking
router.post(
  "/:workerId",
  authMiddleware,
  roleMiddleware("user"),
  param("workerId").custom((value) => {
    return mongoose.Types.ObjectId.isValid(value) || /^TECH-\d+$/.test(value);
  }),
  body("serviceType").trim().isLength({ min: 2, max: 80 }),
  body("date").isISO8601(),
  body("location").trim().isLength({ min: 2, max: 150 }),
  validateRequest,
  bookingController.createBooking,
);

// Worker views bookings
router.get(
  "/worker",
  authMiddleware,
  roleMiddleware("worker"),
  workerOnly,
  bookingController.getWorkerBookings,
);

// Worker updates booking status
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("worker"),
  workerOnly,
  param("id").isMongoId(),
  body("status").isIn(["accepted", "completed", "canceled"]),
  validateRequest,
  bookingController.updateBookingStatus,
);

router.patch(
  "/:id/cancel",
  authMiddleware,
  roleMiddleware("user"),
  param("id").isMongoId(),
  validateRequest,
  bookingController.cancelBooking,
);

module.exports = router;