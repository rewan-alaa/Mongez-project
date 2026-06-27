const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const recommendationController = require("../controllers/recommendationController");

router.get(
  "/services",
  authMiddleware,
  roleMiddleware("user"),
  recommendationController.suggestServices,
);

router.get(
  "/fullRecommendation",
  authMiddleware,
  roleMiddleware("user"),
  recommendationController.getFullRecommendations,
);

router.get(
  "/recommendWorkers",
  authMiddleware,
  roleMiddleware("user"),
  recommendationController.recommendWorkers,
);

module.exports = router;
