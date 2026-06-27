const Worker = require("../models/Worker");

exports.searchWorkers = async (req, res) => {
  const { service, location, price, rating } = req.query;

  const workerQuery = { isApproved: true };

  if (service) {
    workerQuery.services = service;
  }

  if (rating) {
    workerQuery.rating = Number(rating);
  }

  if (price) {
    workerQuery.pricePerService = Number(price);
  }

  let workers = await Worker.find(workerQuery).populate({
    path: "user",
    select: "name location",
  });

  if (location) {
    workers = workers.filter((worker) => {
      return (
        worker.user &&
        worker.user.location &&
        worker.user.location.toLowerCase().includes(location.toLowerCase())
      );
    });
  }

  const filteredWorkers = workers.filter((w) => w.user);

  return res.success(200, "Workers fetched", {
    results: filteredWorkers.length,
    workers: filteredWorkers,
  });
};
