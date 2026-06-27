const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  worker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Worker",
    required: true,
  },

  serviceType: {
    type: String,
    required: true,
  },

  date: {
    type: Date,
    required: true,
  },

  location: {
    type: String,
    required: true,
  },

  status: {
    type: String,
    enum: ["pending", "accepted", "completed", "canceled"],
    default: "pending",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// منع double booking
bookingSchema.index({ worker: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Booking", bookingSchema);
