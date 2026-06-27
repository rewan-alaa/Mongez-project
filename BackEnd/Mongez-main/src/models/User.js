const mongoose = require("mongoose");
//const { schema, validate } = require('./tourModel');
const { type } = require("express/lib/response");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const catchAsync = require("../utils/catchAsync");
const crypto = require("crypto");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "user must have a name"],
    unique: true,
  },
  email: {
    type: String,
    required: [true, "user maust have an email"],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, "email must be valid"],
  },
  photo: {
    type: String,
  },
  role: {
    type: String,
    enum: ["user", "worker", "admin"],
    default: "user",
  },
  password: {
    type: String,
    required: [true, "user must have a password"],
    minlength: 8,
    select: false,
  },
  confirmPassword: {
    type: String,
    required: [true, "the password don't match"],
    validate: {
      //this only works on save and create
      validator: function (el) {
        return el === this.password;
      },
      message: "the password are not the same",
    },
  },
  photo: String,
  location: {
    type: String,
    lowercase: true,
    required: [true, "user must have a location"],
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  active: {
    type: Boolean,
    default: true,
    select: false, //to hide this field when quering
  },
});

userSchema.pre("save", async function () {
  //only run this function if password was actually modified
  if (!this.isModified("password")) return;
  //hash the password with cost of 12
  this.password = await bcrypt.hash(this.password, 12);
  //delete confirm password field
  this.confirmPassword = undefined;
});

userSchema.pre(/^find/, function () {
  //this point to current query
  this.find({ active: { $ne: false } });
});

userSchema.pre("save", function () {
  if (!this.isModified("password") || this.isNew) return;
  this.passwordChangedAt = Date.now() - 1000;
});

userSchema.methods.correctPassword = async function (
  candidatePasswprd,
  userPassword,
) {
  return await bcrypt.compare(candidatePasswprd, userPassword);
};

userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimeStamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10,
    );

    //console.log(changedTimeStamp, JWTTimestamp);
    return JWTTimestamp < changedTimeStamp;
  }
  //false means not changed
  return false;
};

userSchema.methods.createPasswordresetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  console.log({ resetToken }, this.passwordResetToken);

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  return resetToken;
};

module.exports = mongoose.model("User", userSchema);
