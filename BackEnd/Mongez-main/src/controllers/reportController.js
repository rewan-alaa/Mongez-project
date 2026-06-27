const Booking = require("../models/Booking");
const Worker = require("../models/Worker");

exports.topRatedWorkers = async (req, res) => {
  const workers = await Worker.find({ isApproved: true })
    .sort({ rating: -1 })
    .limit(5)
    .populate("user", "name");
  return res.success(200, "Top rated workers fetched", { workers });
};

exports.mostRequestedServices = async (req, res) => {
  const bookings = await Booking.aggregate([
    { $group: { _id: "$serviceType", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);
  return res.success(200, "Most requested services fetched", { bookings });
};

exports.availableServices = async (req, res) => {
  const bookings = await Booking.aggregate([
    { $group: { _id: "$serviceType" } },
    { $limit: 5 },
  ]);
  return res.success(200, "Available services fetched", { bookings });
};
