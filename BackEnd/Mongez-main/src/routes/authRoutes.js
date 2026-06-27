const express = require("express");
const rateLimit = require("express-rate-limit");
const { body, param } = require("express-validator");
const router = express.Router();
const authController = require("../controllers/authController");
const validateRequest = require("../middlewares/validateRequest");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many auth requests, please try again later.",
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many password reset attempts, please try again later.",
});

router.post(
  "/register",
  authLimiter,
  body("name").trim().isLength({ min: 2, max: 50 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8, max: 128 }),
  body("confirmPassword")
    .notEmpty()
    .custom((value, { req }) => value === req.body.password),
  body("location").trim().isLength({ min: 2, max: 100 }),
  validateRequest,
  authController.signup,
);

router.post(
  "/login",
  authLimiter,
  body("email").isEmail().normalizeEmail(),
  body("password").notEmpty(),
  validateRequest,
  authController.login,
);

router.post(
  "/forgetPassword",
  passwordResetLimiter,
  body("email").isEmail().normalizeEmail(),
  validateRequest,
  authController.forgotPassword,
);

router.patch(
  "/resetPassword/:token",
  passwordResetLimiter,
  param("token").isLength({ min: 10 }),
  body("password").isLength({ min: 8, max: 128 }),
  body("confirmPassword")
    .notEmpty()
    .custom((value, { req }) => value === req.body.password),
  validateRequest,
  authController.resetPassword,
);
router.patch(
  "/updatePassword",
  authController.protect,
  body("passwordCurrent").notEmpty(),
  body("password").isLength({ min: 8, max: 128 }),
  body("confirmPassword")
    .notEmpty()
    .custom((value, { req }) => value === req.body.password),
  validateRequest,
  authController.updatePassword,
);

// userRouter.patch("/updateMe", authController.protect, userController.updateMe);
// userRouter.delete("/deleteMe", authController.protect, userController.deleteMy);

module.exports = router;
