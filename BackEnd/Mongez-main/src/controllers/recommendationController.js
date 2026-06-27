const Booking = require("../models/Booking");
const Worker = require("../models/Worker");
const User = require("../models/User");

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // نصف قطر الأرض بالكيلومتر
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculateWorkerScore(worker, userLocation, weights) {
  const {
    ratingWeight = 0.4,
    priceWeight = 0.2,
    experienceWeight = 0.2,
    distanceWeight = 0.2,
  } = weights;

  const ratingScore = (worker.rating / 5) * 100;

  const maxPrice = 1000;
  const priceScore = Math.max(
    0,
    ((maxPrice - worker.pricePerService) / maxPrice) * 100,
  );

  const maxExperience = 20;
  const experienceScore = Math.min(
    (worker.experienceYears / maxExperience) * 100,
    100,
  );

  let distanceScore = 0;
  if (userLocation && worker.location) {
    const distance = calculateDistance(
      userLocation.lat,
      userLocation.lon,
      worker.location.lat,
      worker.location.lon,
    );
    const maxDistance = 50;
    distanceScore = Math.max(0, ((maxDistance - distance) / maxDistance) * 100);
  }

  const totalScore =
    ratingScore * ratingWeight +
    priceScore * priceWeight +
    experienceScore * experienceWeight +
    distanceScore * distanceWeight;

  return {
    totalScore: Math.round(totalScore * 100) / 100,
    breakdown: {
      ratingScore: Math.round(ratingScore * 100) / 100,
      priceScore: Math.round(priceScore * 100) / 100,
      experienceScore: Math.round(experienceScore * 100) / 100,
      distanceScore: Math.round(distanceScore * 100) / 100,
    },
  };
}

async function buildRecommendedWorkers(userId, query = {}) {
  const {
    serviceType,
    maxDistance = 50,
    minRating = 3.5,
    maxPrice,
    limit = 10,
  } = query;

  const user = await User.findById(userId);
  const userLocation = user ? user.location : null;
  const hasGeoUserLocation =
    userLocation &&
    typeof userLocation === "object" &&
    userLocation.lat !== undefined &&
    userLocation.lon !== undefined;

  const filter = {
    isApproved: true,
    rating: { $gte: Number(minRating) || 0 },
  };

  if (serviceType) {
    filter.services = serviceType;
  }

  if (maxPrice) {
    filter.pricePerService = { $lte: parseFloat(maxPrice) };
  }

  let workers = await Worker.find(filter)
    .select("services rating pricePerService experienceYears availability")
    .populate("user", "name location")
    .lean();

  const hasWorkerGeo = workers.some(
    (worker) =>
      worker.location &&
      worker.location.lat !== undefined &&
      worker.location.lon !== undefined,
  );

  if (hasGeoUserLocation && hasWorkerGeo) {
    workers = workers.filter((worker) => {
      if (!worker.location) return false;
      const distance = calculateDistance(
        userLocation.lat,
        userLocation.lon,
        worker.location.lat,
        worker.location.lon,
      );
      worker.distance = Math.round(distance * 100) / 100;
      return distance <= Number(maxDistance);
    });
  }

  const weights = {
    ratingWeight: 0.4,
    priceWeight: 0.2,
    experienceWeight: 0.2,
    distanceWeight: 0.2,
  };

  workers = workers.map((worker) => {
    const scoreData = calculateWorkerScore(
      worker,
      hasGeoUserLocation ? userLocation : null,
      weights,
    );
    return {
      ...worker,
      score: scoreData.totalScore,
      scoreBreakdown: scoreData.breakdown,
    };
  });

  workers.sort((a, b) => b.score - a.score);
  workers = workers.slice(0, parseInt(limit, 10) || 10);

  return {
    success: true,
    count: workers.length,
    recommendedWorkers: workers,
    filters: {
      serviceType,
      minRating,
      maxPrice,
      maxDistance,
      userLocation,
    },
  };
}

async function buildSuggestedServices(userId) {
  const LIMIT = 5;

  const bookings = await Booking.find({ user: userId })
    .select("serviceType createdAt")
    .sort({ createdAt: -1 })
    .lean();

  let suggestedServices = [];

  if (bookings.length) {
    const serviceCount = {};
    bookings.forEach((booking) => {
      serviceCount[booking.serviceType] =
        (serviceCount[booking.serviceType] || 0) + 1;
    });

    suggestedServices = Object.entries(serviceCount)
      .sort((a, b) => b[1] - a[1])
      .map(([serviceType, count]) => ({
        serviceType,
        reason: "based_on_your_history",
        bookingCount: count,
      }));
  }

  if (suggestedServices.length < LIMIT) {
    const popularServices = await Booking.aggregate([
      {
        $group: {
          _id: "$serviceType",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: LIMIT },
    ]);

    popularServices.forEach((item) => {
      const alreadyExists = suggestedServices.some(
        (s) => s.serviceType === item._id,
      );
      if (!alreadyExists && suggestedServices.length < LIMIT) {
        suggestedServices.push({
          serviceType: item._id,
          reason: "popular_service",
          totalBookings: item.count,
        });
      }
    });
  }

  suggestedServices = suggestedServices.slice(0, LIMIT);

  return {
    success: true,
    count: suggestedServices.length,
    suggestedServices,
  };
}

exports.recommendWorkers = async (req, res) => {
  try {
    const data = await buildRecommendedWorkers(req.user._id, req.query);
    return res.success(200, "Recommended workers fetched", data);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "خطأ في التوصية بالعمال",
      error: error.message,
    });
  }
};

exports.suggestServices = async (req, res) => {
  try {
    const data = await buildSuggestedServices(req.user._id);
    return res.success(200, "Suggested services fetched", data);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error suggesting services",
      error: error.message,
    });
  }
};

exports.updateRecommendationsAfterBooking = async (bookingId) => {
  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) return;

    console.log(`✅ تم تحديث التوصيات بعد الحجز: ${bookingId}`);
  } catch (error) {
    console.error("خطأ في تحديث التوصيات:", error);
  }
};

exports.getFullRecommendations = async (req, res) => {
  try {
    const { serviceType, maxDistance, minRating, maxPrice } = req.query;

    const workersResult = await buildRecommendedWorkers(req.user._id, {
      serviceType,
      maxDistance,
      minRating,
      maxPrice,
      limit: 5,
    });

    const servicesResult = await buildSuggestedServices(req.user._id);

    return res.success(200, "Full recommendations fetched", {
      recommendations: {
        workers: workersResult.recommendedWorkers || [],
        services: servicesResult.suggestedServices || [],
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching full recommendations",
      error: error.message,
    });
  }
};

module.exports = exports;
