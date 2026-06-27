const Notification = require("../models/notification");
const Worker = require("../models/Worker");

// Get user notifications
exports.getMyNotifications = async (req, res) => {
  let filter = { targetRole: req.user.role };

  if (req.user.role === "user") {
    filter.user = req.user._id;
  }

  if (req.user.role === "worker") {
    const worker = await Worker.findOne({ user: req.user._id });
    if (!worker) {
      return res.status(404).json({ message: "Worker profile not found" });
    }
    filter.worker = worker._id;
  }

  const notifications = await Notification.find(filter).sort({ createdAt: -1 });

  return res.success(200, "Notifications fetched", { notifications });
};

exports.markAsRead = async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      targetRole: req.user.role,
    },
    { isRead: true },
    { new: true },
  );

  if (!notification) {
    return res.status(404).json({ message: "Notification not found" });
  }

  return res.success(200, "Marked as read", { notification });
};
