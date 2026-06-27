const Review = require("../models/Review");
const Booking = require("../models/Booking");
const Worker = require("../models/Worker");
const { notifyAdmin } = require("../services/notifyAdmins");

exports.createReview = async (req, res, next) => {
  try {
    const bookingId = req.params.bookingId;
    const { rating, comment } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking || booking.status !== "completed") {
      return res.status(400).json({ message: "Booking not completed" });
    }

    const existingReview = await Review.findOne({
      booking: bookingId,
      user: req.user._id,
    });

    if (existingReview) {
      return res
        .status(400)
        .json({ message: "You already reviewed this booking" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not allowed to review this booking" });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }

    const review = await Review.create({
      booking: bookingId,
      user: req.user._id,
      worker: booking.worker,
      rating,
      comment,
    });

    // ✅ Spam check
    const reviewsCount = await Review.countDocuments({
      user: req.user._id,
      createdAt: {
        $gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    });

    if (reviewsCount > 5) {
      await notifyAdmin({
        type: "SPAM_REVIEWS",
        message: "User posted too many reviews in short time",
        user: req.user._id,
        meta: { reviewsCount },
      });
    }

    // ✅ استخدم updateStats عشان يحسب الـ rating صح من الـ DB مش manually
    await Worker.updateStats(booking.worker);

    // ✅ تحقق من الـ rating بعد التحديث وبلّغ الـ admin لو وقع
    const updatedWorker = await Worker.findById(booking.worker);
    if (!updatedWorker) {
      return res.status(404).json({ message: "Worker not found" });
    }

    if (updatedWorker.rating < 2) {
      await notifyAdmin({
        type: "LOW_WORKER_RATING",
        message: "Worker rating dropped critically",
        worker: updatedWorker._id,
        meta: { rating: updatedWorker.rating },
      });
    }

    return res.success(201, "Review submitted", { review });
  } catch (err) {
    next(err);
  }
};

exports.getAllReviews = async (req, res, next) => {
  try {
    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ user: { $ne: null } })
      .populate("user", "name")
      .populate("worker", "name")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    const total = await Review.countDocuments({ user: { $ne: null } });

    return res.success(200, "Reviews fetched", {
      results: reviews.length,
      page,
      total,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};