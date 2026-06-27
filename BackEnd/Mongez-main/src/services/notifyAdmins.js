const Notification = require("../models/notification");

exports.notifyAdmin = async ({
  type = "SUSPICIOUS_ACTIVITY",
  message,
  user = null,
  worker = null,
  meta = {},
}) => {
  try {
    await Notification.create({
      type,
      targetRole: "admin",
      message,
      user,
      worker,
      meta,
    });
  } catch (err) {
    console.error("Failed to notify admin:", err.message);
  }
};
