// src/app.js
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const config = require("./config");
const authRoutes = require("./routes/authRoutes");
const listingRoutes = require("./routes/listingRoutes");
const messageRoutes = require("./routes/messageRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const profileRoutes = require("./routes/profileRoutes");
const adminRoutes = require("./routes/adminRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const sizeRoutes = require("./routes/sizeRoutes");
const colorRoutes = require("./routes/colorRoutes");
const adRoutes = require("./routes/adRoutes");
const sellerRoutes = require("./routes/sellerRoutes");
const { uploadsDir } = require("./config/storage");

const app = express();
app.disable("x-powered-by");
const allowedOrigins = config.security.corsOrigins;
const hasCorsWhitelist = Array.isArray(allowedOrigins) && allowedOrigins.length > 0;
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || !hasCorsWhitelist || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  optionsSuccessStatus: 204,
};

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { message: "Too many login attempts, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

const messagesLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { message: "Too many requests from this IP, please slow down." },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(helmet());
app.use(cors(corsOptions));
const jsonLimit = config.security.jsonLimit || "1mb";
app.use(express.json({ limit: jsonLimit }));
app.use(express.urlencoded({ extended: true, limit: jsonLimit }));

app.use((err, req, res, next) => {
  if (err && err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed by CORS policy" });
  }
  return next(err);
});

app.use(
  "/uploads",
  express.static(uploadsDir, {
    fallthrough: false,
    immutable: true,
    maxAge: "7d",
    redirect: false,
  }),
);

app.get("/", (req, res) => {
  res.json({ name: "TuniMode API", status: "OK" });
});

app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);
app.use("/api", profileRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/messages", messagesLimiter);
app.use("/api/messages", messageRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/sizes", sizeRoutes);
app.use("/api/colors", colorRoutes);
app.use("/api/ads", adRoutes);
app.use("/api/sellers", sellerRoutes);

module.exports = app;
