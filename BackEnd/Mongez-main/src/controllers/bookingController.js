const Booking = require("../models/Booking");
const Worker = require("../models/Worker");
const User = require("../models/User");
const createNotification = require("../utils/createNotification");

exports.createBooking = async (req, res) => {
  try {
    const workerId = req.params.workerId;
    const { serviceType, date, location } = req.body;

    let worker = null;

    if (typeof workerId === "string" && workerId.startsWith("TECH-")) {
      // TECH IDs come from AI/flask. Match against technician users in a more flexible way.
      // Current expected format (may differ depending on seeding):
      //   worker_<TECH-xxxx>_<n>@mongez.com
      const techNumeric = workerId.replace(/^TECH-/, "");

      const attemptedEmailPatterns = [
        // worker_TECH-1272_<n>@mongez.com
        new RegExp(`^worker_${workerId}_[0-9]+@mongez\\.com$`),
        // worker_1272_<n>@mongez.com
        new RegExp(`^worker_${techNumeric}_[0-9]+@mongez\\.com$`),
        // worker_<anything containing TECH-1272>_<n>@mongez.com
        new RegExp(`^worker_.*${workerId}.*_[0-9]+@mongez\\.com$`),
        // worker_<anything containing 1272>_<n>@mongez.com
        new RegExp(`^worker_.*${techNumeric}.*_[0-9]+@mongez\\.com$`),
      ];

      let user = null;
      let matchedPattern = null;

      for (const pattern of attemptedEmailPatterns) {
        // eslint-disable-next-line no-await-in-loop
        user = await User.findOne({ email: pattern });
        if (user) {
          matchedPattern = pattern;
          break;
        }
      }

      if (user) {
        worker = await Worker.findOne({ user: user._id }).populate("user");
      }

      // Diagnostics to understand 400 reasons
      if (!user) {
        console.warn("[createBooking] TECH lookup failed: no User found", {
          workerId,
          techNumeric,
          attemptedEmailPatterns: attemptedEmailPatterns.map((p) => p.toString()),
        });
      } else if (!worker) {
        console.warn("[createBooking] TECH lookup found User but no Worker", {
          workerId,
          techNumeric,
          userId: user._id?.toString(),
          matchedPattern: matchedPattern?.toString(),
        });
      } else {
        console.info("[createBooking] TECH lookup OK", {
          workerId,
          techNumeric,
          workerIdMongo: worker._id?.toString(),
          isApproved: worker.isApproved,
          userId: worker.user?._id?.toString(),
          matchedPattern: matchedPattern?.toString(),
        });
      }
    } else {
      worker = await Worker.findById(workerId).populate("user");
    }


    if (!worker || !worker.isApproved)
      return res.status(400).json({ message: "Worker not available" });

    const booking = await Booking.create({
      user: req.user._id,
      worker: worker._id,
      serviceType,
      date,
      location,
    });

    await createNotification({
      targetRole: "worker",
      workerId: worker._id,
      userId: worker.user._id,
      message: "You have a new booking request",
      type: "booking",
    });

    return res.success(201, "Booking created successfully", { booking });
  } catch (error) {
    return res.status(400).json({ status: "fail", message: error.message });
  }
};

// ✅ User يشوف الـ bookings بتاعته
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("worker")
      .sort("-createdAt");

    return res.success(200, "Bookings fetched", { bookings });
  } catch (err) {
    return res.status(500).json({ message: "Error fetching bookings", error: err.message });
  }
};

exports.getWorkerBookings = async (req, res) => {
  const bookings = await Booking.find({ worker: req.worker._id });
  return res.success(200, "Worker bookings fetched", { bookings });
};

exports.updateBookingStatus = async (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ["accepted", "completed", "canceled"];

  if (!status) return res.status(400).json({ message: "Status is required" });
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.worker.toString() !== req.worker._id.toString()) {
    return res.status(403).json({ message: "Not your booking" });
  }

  booking.status = status;
  await booking.save();

  return res.success(200, "Booking updated", { booking });
};

exports.cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });

  if (booking.user.toString() !== req.user._id.toString())
    return res.status(403).json({ message: "Not your booking" });

  if (booking.status !== "pending")
    return res.status(400).json({ message: "Cannot cancel this booking" });

  booking.status = "canceled";
  await booking.save();

  return res.success(200, "Booking canceled", { booking });
};