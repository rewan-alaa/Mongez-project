const Worker = require("../models/Worker");
const User = require("../models/User");
const Review = require("../models/Review");
const Booking = require("../models/Booking");

// View all users
exports.getUsers = async (req, res) => {
  const users = await User.find({ role: "user" }).select("-password");
  return res.success(200, "Users fetched", { users });
};
exports.getWorkers = async (req, res) => {
  const workers = await Worker.find({ isApproved: true }).populate(
    "user",
    "name email role location",
  );

  return res.success(200, "Workers fetched", {
    results: workers.length,
    workers,
  });
};

exports.getOneWorker = async (req, res) => {
  // 1️⃣ جيب الـ worker مع الـ user info
  const worker = await Worker.findById(req.params.id).populate(
    "user",
    "-password",
  );

  if (!worker) return res.status(404).json({ message: "Worker not found" });

  // 2️⃣ جيب كل الـ reviews الخاصة بالـ worker
  const reviews = await Review.find({ worker: worker._id });

  // 3️⃣ احسب totalReviews و rating
  const totalReviews = reviews.length;
  const rating =
    reviews.reduce((acc, r) => acc + r.rating, 0) / (totalReviews || 1);

  // 4️⃣ رجع الـ worker مع الـ rating و totalReviews المحدثة
  return res.success(200, "Worker fetched", {
    ...worker.toObject(),
    totalReviews,
    rating,
  });
};

exports.getLowPerformingWorkers = async (req, res) => {
  const workers = await Worker.find().populate("user", "name email");
  const lowPerforming = workers.filter((worker) => worker.rating < 3);
  return res.success(200, "Low performing workers fetched", {
    workers: lowPerforming,
  });
};

exports.getOneUser = async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.success(200, "User fetched", { user });
};

// Block user (soft delete)
exports.blockUser = async (req, res) => {
  const user = await User.findById(req.params.id).select("+active");
  if (!user) return res.status(404).json({ message: "User not found" });

  user.active = false;
  await user.save();
  return res.success(200, "User blocked successfully", {});
};

// Delete user (hard delete)
exports.deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  return res.success(200, "User deleted successfully", {});
};

// Approve Worker
exports.approveWorker = async (req, res) => {
  const worker = await Worker.findById(req.params.id);
  if (!worker) return res.status(404).json({ message: "Worker not found" });

  worker.isApproved = true;
  await worker.save();

  return res.success(200, "Worker approved successfully", {});
};

// Get Pending Workers
exports.getPendingWorkers = async (req, res) => {
  const workers = await Worker.find({ isApproved: false }).populate("user");
  return res.success(200, "Pending workers fetched", { workers });
};

exports.getAllBookings = async (req, res) => {
  const bookings = await Booking.find()
    .populate("user", "name")
    .populate("worker");

  return res.success(200, "Bookings fetched", { bookings });
};

exports.deleteBooking = async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });

  return res.success(200, "Booking deleted successfully", {});
};

exports.deleteReview = async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: "Review not found" });

  return res.success(200, "Review removed", {});
};
