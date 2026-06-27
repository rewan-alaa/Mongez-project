const express = require("express");
const { body, param, query } = require("express-validator");
const router = express.Router({ mergeParams: true });
const reviewController = require("../controllers/reviewController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validateRequest = require("../middlewares/validateRequest");

router.post(
  "/:bookingId",
  authMiddleware,
  roleMiddleware("user"),
  param("bookingId").isMongoId(),
  body("rating").isInt({ min: 1, max: 5 }),
  body("comment").optional().trim().isLength({ max: 500 }),
  validateRequest,
  reviewController.createReview,
);

router.get(
  "/getAll",
  authMiddleware,
  roleMiddleware("admin"),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  validateRequest,
  reviewController.getAllReviews,
);

module.exports = router;
