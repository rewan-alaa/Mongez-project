const Booking = require("../models/Booking");

exports.getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("worker", "services pricePerService")
    .sort({ createdAt: -1 });

  return res.success(200, "Bookings fetched", { bookings });
};
