module.exports = (req, res, next) => {
  res.success = (statusCode, message, data = {}) => {
    return res.status(statusCode).json({
      status: "success",
      message,
      data,
    });
  };

  next();
};
