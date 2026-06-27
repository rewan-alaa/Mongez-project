const mongoose = require("mongoose");

const workerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    services: {
      type: [String],
      required: [true, "Worker must have at least one service"],
    },

    pricePerService: {
      type: Number,
      required: true,
    },

    experienceYears: {
      type: Number,
      default: 0,
    },

    rating: {
      type: Number,
      default: 0,
    },

    totalReviews: {
      type: Number,
      default: 0,
    },

    location: {
      type: String,
      default: "Cairo",
    },

    bio: {
      type: String,
      default: "",
    },

    isApproved: {
      type: Boolean,
      default: false,
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    availability: [
      {
        day: String,
        from: String,
        to: String,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ✅ Static method لتحديث الـ rating و totalReviews أوتوماتيك
workerSchema.statics.updateStats = async function (workerId) {
  const Review = require("./Review");

  const reviews = await Review.find({ worker: workerId });
  const totalReviews = reviews.length;
  const rating =
    totalReviews > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews
      : 0;

  await this.findByIdAndUpdate(workerId, {
    rating: parseFloat(rating.toFixed(1)),
    totalReviews,
  });
};

module.exports = mongoose.model("Worker", workerSchema);