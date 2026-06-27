const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const categoryController = require("../controllers/categoryController");
const reportController = require("../controllers/reportController");

router.get(
  "/workers/pending",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.getPendingWorkers,
);

router.patch(
  "/workers/approve/:id",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.approveWorker,
);

router.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.getUsers,
);
router.patch(
  "/users/block/:id",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.blockUser,
);
router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.deleteUser,
);

router.post(
  "/categories",
  authMiddleware,
  roleMiddleware("admin"),
  categoryController.createCategory,
);
router.get(
  "/categories",
  authMiddleware,
  roleMiddleware("admin", "user"),
  categoryController.getCategories,
);
router.delete(
  "/categories/:id",
  authMiddleware,
  roleMiddleware("admin"),
  categoryController.deleteCategory,
);

router.get(
  "/reports/top-workers",
  authMiddleware,
  roleMiddleware("admin"),
  reportController.topRatedWorkers,
);
router.get(
  "/low-performing-workers",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.getLowPerformingWorkers,
);
router.get(
  "/reports/top-services",
  authMiddleware,
  roleMiddleware("admin", "user"),
  reportController.mostRequestedServices,
);

router.get(
  "/bookings",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.getAllBookings,
);

router.delete(
  "/bookings/:id",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.deleteBooking,
);

router.get(
  "/getAllWorkers",
  authMiddleware,
  roleMiddleware("admin", "user"),
  adminController.getWorkers,
);

router.get(
  "/getOneWorker/:id",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.getOneWorker,
);

router.get(
  "/getOneUser/:id",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.getOneUser,
);

router.delete(
  "/reviews/:id",
  authMiddleware,
  roleMiddleware("admin"),
  adminController.deleteReview,
);

module.exports = router;
