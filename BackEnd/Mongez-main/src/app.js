// const express = require("express");
// //const userRoutes = require("./routes/userRoutes");
// const authRoutes = require("./routes/authRoutes");
// const workerRoutes = require("./routes/workerRoutes");
// const adminRoutes = require("./routes/adminRoutes");
// const bookingRoutes = require("./routes/bookingRoutes");
// const reviewRoutes = require("./routes/reviewRoutes");
// const searchRoutes = require("./routes/searchRoutes");
// const recommendationRoutes = require("./routes/recommendationRoutes");
// const notificationRoutes = require("./routes/notificationRoutes");
// const userRoutes = require("./routes/userRoutes");
// const rateLimit = require("express-rate-limit");
// const helmet = require("helmet");
// const morgan = require("morgan");
// const mongoSanitize = require("mongo-sanitize");
// const cors = require("cors");
// const responseHelpers = require("./middlewares/responseHelpers");
// // const expressMongoSanitize = require("express-mongo-sanitize");
// //const xss = require("xss-clean");
// const hpp = require("hpp");
// const app = express();

// //1) set security http headers
// app.use(helmet());

// const corsOptions = {
//   credentials: true,
// };

// // In development, allow all localhost ports; in production, use FRONTEND_URL
// if (process.env.NODE_ENV !== "production") {
//   corsOptions.origin = function (origin, callback) {
//     // Allow no origin (mobile, curl, Postman) and localhost in dev
//     if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
//       callback(null, true);
//     } else {
//       callback(new Error('Not allowed by CORS'));
//     }
//   };
// } else {
//   corsOptions.origin = process.env.FRONTEND_URL;
// }

// app.use(cors(corsOptions));

// //limiting requests from same api
// const limiter = rateLimit({
//   max: 100,
//   windowMs: 60 * 60 * 1000,
//   message: "too many requests from this ip, please try again in an hour!",
// });
// app.use("/api", limiter);

// if (process.env.NODE_ENV === "development") {
//   app.use(morgan("dev"));
// }

// //body parser, reading data from body into req.body
// app.use(
//   express.json({
//     limit: "10kb",
//   }),
// );

// app.use(responseHelpers);

// //data sanitization against NoSQL query injection
// app.use((req, res, next) => {
//   // Sanitize body, query, and params
//   if (req.body) req.body = mongoSanitize(req.body);
//   if (req.query) req.query = mongoSanitize(req.query);
//   if (req.params) req.params = mongoSanitize(req.params);
//   next();
// });

// //data sanitization against XSS
// //app.use(xss());

// //prevent parameter pollution
// app.use(
//   hpp({
//     whitelist: [
//       // 'duration',
//     ],
//   }),
// );

// //app.use("/api/v1/users", userRoutes);
// app.use("/api/v1/auth", authRoutes);
// app.use("/api/v1/admin", adminRoutes);
// app.use("/api/v1/worker", workerRoutes);
// app.use("/api/v1/bookings", bookingRoutes);
// app.use("/api/v1/reviews", reviewRoutes);
// app.use("/api/v1/search", searchRoutes);
// app.use("/api/v1/users", userRoutes);
// app.use("/api/v1/recommend", recommendationRoutes);
// app.use("/api/v1/notifications", notificationRoutes);

// app.get('/__routes', (req, res) => {
//   const routes = app._router.stack
//     .filter((layer) => layer.route)
//     .map((layer) => ({
//       path: layer.route.path,
//       methods: layer.route.methods,
//     }));
//   res.json({ routes });
// });

// app.use((err, req, res, next) => {
//   const statusCode = err.statusCode || 500;
//   const status = err.status || "error";

//   res.status(statusCode).json({
//     status,
//     message: err.message || "Internal server error",
//   });
// });

// module.exports = app;
const express = require("express");
//const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const workerRoutes = require("./routes/workerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const searchRoutes = require("./routes/searchRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const userRoutes = require("./routes/userRoutes");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoSanitize = require("mongo-sanitize");
const cors = require("cors");
const responseHelpers = require("./middlewares/responseHelpers");
// const expressMongoSanitize = require("express-mongo-sanitize");
//const xss = require("xss-clean");
const hpp = require("hpp");
const app = express();

//1) set security http headers
app.use(helmet());

const corsOptions = {
  credentials: true,
};

// In development, allow all localhost ports; in production, use FRONTEND_URL
if (process.env.NODE_ENV !== "production") {
  corsOptions.origin = function (origin, callback) {
    // Allow no origin (mobile, curl, Postman) and localhost in dev
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  };
} else {
  corsOptions.origin = process.env.FRONTEND_URL;
}

app.use(cors(corsOptions));

//limiting requests from same api
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: "too many requests from this ip, please try again in an hour!",
});
app.use("/api", limiter);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

//body parser, reading data from body into req.body
app.use(
  express.json({
    limit: "10kb",
  }),
);

app.use(responseHelpers);

//data sanitization against NoSQL query injection
app.use((req, res, next) => {
  // Sanitize body, query, and params
  if (req.body) req.body = mongoSanitize(req.body);
  if (req.query) req.query = mongoSanitize(req.query);
  if (req.params) req.params = mongoSanitize(req.params);
  next();
});

//prevent parameter pollution
app.use(
  hpp({
    whitelist: [
      // 'duration',
    ],
  }),
);

// --- التعديلات هنا ---
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);

// تعديل السطر ده: إضافة حرف الـ s ليكون workers
app.use("/api/v1/workers", workerRoutes); 

app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/recommend", recommendationRoutes);
app.use("/api/v1/notifications", notificationRoutes);

app.get('/__routes', (req, res) => {
  const routes = app._router.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route.path,
      methods: layer.route.methods,
    }));
  res.json({ routes });
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status = err.status || "error";

  res.status(statusCode).json({
    status,
    message: err.message || "Internal server error",
  });
});

module.exports = app;