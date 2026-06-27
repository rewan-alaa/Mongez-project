const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const ApiFeatures = require("../utils/apiFeatures");
const User = require("../models/User.js");
const Review = require("../models/Review.js");
const { Model } = require("mongoose");

exports.createOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.findOne({ user: req.user._id });
    if (doc) return next(new AppError("Model profile already exists", 400));

    const model = await Model.create({
      user: req.user._id,
      services: req.body.services,
      pricePerService: req.body.pricePerService,
      experienceYears: req.body.experienceYears,
      locations: req.body.locations,
    });

    return res.success(201, "Model created, waiting for admin approval", {
      model,
    });
  });

exports.getReviews = (Model) =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.findOne({ user: req.user._id });

    if (!doc) {
      return next(new AppError("Model profile does not exist", 400));
    }

    const reviews = await Review.find({ worker: doc._id })
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .populate("booking");

    return res.success(200, "Reviews fetched", {
      results: reviews.length,
      reviews,
    });
  });

exports.updateProfile = (Model) =>
  catchAsync(async (req, res, next) => {
    const updates = (({
      services,
      pricePerService,
      experienceYears,
      locations,
    }) => ({
      services,
      pricePerService,
      experienceYears,
      locations,
    }))(req.body);

    const doc = await Model.findOneAndUpdate({ user: req.user._id }, updates, {
      new: true,
      runValidators: true,
    });

    return res.success(200, "Profile updated", { doc });
  });
