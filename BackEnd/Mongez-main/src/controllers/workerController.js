const Worker = require("../models/Worker");
const Review = require("../models/Review");
const Booking = require("../models/Booking");
const factory = require("./handlerFactory");
const catchAsync = require("../utils/catchAsync");
const axios = require("axios");
const mongoose = require("mongoose");

const getRandomStats = (workerId) => {
  const locations = ["Cairo", "Giza", "Alexandria", "Mansoura", "Tanta", "Nasr City", "Heliopolis", "Maadi"];
  const id = workerId.toString();
  const seed = id.charCodeAt(id.length - 1) + id.charCodeAt(id.length - 2);

  const rating = parseFloat((3.5 + (seed % 15) / 10).toFixed(1));
  const totalReviews = 5 + (seed % 45);
  const location = locations[seed % locations.length];

  return { rating, totalReviews, location };
};

exports.createProfile = factory.createOne(Worker);
exports.getMyReviews = factory.getReviews(Worker);
exports.updateProfile = factory.updateProfile(Worker);

exports.getMyProfile = catchAsync(async (req, res, next) => {
  const worker = await Worker.findOne({ user: req.user._id });

  if (!worker) {
    return res.status(404).json({ message: "Worker not found" });
  }

  const reviews = await Review.find({ worker: worker._id });
  const totalReviews = reviews.length;
  const rating =
    totalReviews > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews
      : 0;

  return res.success(200, "Worker profile fetched", {
    worker: {
      ...worker.toObject(),
      totalReviews,
      rating: parseFloat(rating.toFixed(1)),
    },
  });
});

exports.getAvailableWorkers = async (req, res) => {
  const filter = {};

  if (req.query.days) {
    filter.availability = { $in: req.query.days.split(",") };
  }

  if (req.query.service) {
    filter.services = { $in: [req.query.service] };
  }

  try {
    let workers = await Worker.find(filter).populate(
      "user",
      "name email phone role services",
    );

    const workersWithStats = await Promise.all(
      workers.map(async (worker) => {
        const reviews = await Review.find({ worker: worker._id });

        const realTotalReviews = reviews.length;
        const realRating =
          realTotalReviews > 0
            ? reviews.reduce((acc, r) => acc + r.rating, 0) / realTotalReviews
            : 0;

        const randomStats = getRandomStats(worker._id);
        const totalReviews = realTotalReviews > 0 ? realTotalReviews : randomStats.totalReviews;
        const rating = realTotalReviews > 0 ? parseFloat(realRating.toFixed(1)) : randomStats.rating;
        const location = worker.location && worker.location !== "Cairo" ? worker.location : randomStats.location;

        return {
          ...worker.toObject(),
          totalReviews,
          rating,
          reviews,
          primaryService: worker.services?.[0] || "General",
          location,
        };
      }),
    );

    const sortedWorkers = workersWithStats.sort((a, b) => b.rating - a.rating);

    return res.success(200, "Available workers fetched", {
      results: sortedWorkers.length,
      workers: sortedWorkers,
    });
  } catch (err) {
    console.error("[ERROR] getAvailableWorkers failed:", err);
    return res.status(500).json({ message: "Error fetching workers", error: err.message });
  }
};

exports.getWorkerById = async (req, res) => {
  try {
    const { id } = req.params;

    const isValidObjectId = typeof id === "string" && mongoose.Types.ObjectId.isValid(id) && /^[0-9a-fA-F]{24}$/.test(id);
    if (isValidObjectId) {
      let worker = null;
      try {
        worker = await Worker.findById(id).populate("user", "name email phone");
      } catch (findErr) {
        console.error("[ERROR] Worker.findById failed for id", id, findErr.message);
      }

      if (worker) {
        const reviews = await Review.find({ worker: worker._id });
        const realTotalReviews = reviews.length;
        const realRating =
          realTotalReviews > 0
            ? reviews.reduce((acc, r) => acc + r.rating, 0) / realTotalReviews
            : 0;

        const randomStats = getRandomStats(worker._id);
        const totalReviews = realTotalReviews > 0 ? realTotalReviews : randomStats.totalReviews;
        const rating = realTotalReviews > 0 ? parseFloat(realRating.toFixed(1)) : randomStats.rating;
        const location = worker.location && worker.location !== "Cairo" ? worker.location : randomStats.location;

        return res.success(200, "Worker fetched", {
          worker: {
            ...worker.toObject(),
            totalReviews,
            rating,
            location,
          },
        });
      }
    }

    if (typeof id === "string" && id.startsWith("TECH-")) {
      try {
        const flaskResponse = await axios.post("http://localhost:5000/recommend", {
          area: "All",
          service: "All",
          top_n: 2500,
        });

        const technicians = flaskResponse.data.technicians || [];
        const tech = technicians.find((t) => t.technician_id === id);

        if (!tech) {
          return res.status(404).json({ message: "Worker not found" });
        }

        return res.status(200).json({
          status: "success",
          data: {
            worker: {
              _id: tech.technician_id,
              user: { name: tech.name },
              services: [tech.service_type],
              location: tech.area,
              rating: tech.rating,
              totalReviews: tech.completed_jobs,
              pricePerService: tech.price_per_hour_egp,
              experienceYears: tech.years_experience,
              bio: tech.description,
              availability: [],
            },
          },
        });
      } catch (flaskErr) {
        console.error("[ERROR] Flask lookup failed:", flaskErr.message);
        return res.status(404).json({ message: "Worker not found" });
      }
    }

    return res.status(404).json({ message: "Worker not found" });
  } catch (err) {
    console.error("[ERROR] getWorkerById failed:", err);
    return res.status(500).json({ message: "Error fetching worker", error: err.message });
  }
};

exports.setAvailability = async (req, res) => {
  const worker = await Worker.findOne({ user: req.user._id });
  worker.availability = req.body.availability;
  await worker.save();

  return res.success(200, "Availability updated", {
    availability: worker.availability,
  });
};

exports.getEarnings = async (req, res) => {
  const worker = await Worker.findOne({ user: req.user._id });

  const bookings = await Booking.find({
    worker: worker._id,
    status: "completed",
  });

  const total = worker.pricePerService * bookings.length;

  return res.success(200, "Earnings fetched", {
    totalEarnings: total,
    completedJobs: bookings.length,
  });
};

exports.workHistory = async (req, res) => {
  const worker = await Worker.findOne({ user: req.user._id });

  const bookings = await Booking.find({ worker: worker._id }).populate("user");

  return res.success(200, "Work history fetched", {
    workHistory: bookings,
  });
};