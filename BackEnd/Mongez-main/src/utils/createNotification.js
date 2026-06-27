const Notification = require("../models/notification");

module.exports = async ({
  targetRole,
  userId = null,
  workerId = null,
  message,
  type = "system",
}) => {
  await Notification.create({
    targetRole,
    user: userId,
    worker: workerId,
    message,
    type,
  });
};
