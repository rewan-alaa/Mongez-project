const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      default: null,
    },
    worker: {
      type: mongoose.Schema.ObjectId,
      ref: "Worker",
      default: null,
    },
    targetRole: {
      type: String,
      enum: ["user", "worker", "admin"],
      required: true,
    },
    type: String,
    message: String,
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Notification", notificationSchema);
