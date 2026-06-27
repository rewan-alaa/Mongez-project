const Worker = require("../models/Worker");

const workerOnly = async (req, res, next) => {
  const worker = await Worker.findOne({ user: req.user._id });
  if (!worker || !worker.isApproved)
    return res.status(403).json({ message: "Worker not approved" });

  req.worker = worker; // 👈 نخزن الـ worker
  next();
};

module.exports = workerOnly;
