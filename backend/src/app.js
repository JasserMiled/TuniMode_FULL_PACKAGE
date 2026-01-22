// src/app.js
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const session = require("express-session");
const RedisStore = require("connect-redis").default;
const { createClient: createRedisClient } = require("redis");
const csurf = require("csurf");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");

const config = require("./config");
const authRoutes = require("./routes/authRoutes");
const listingRoutes = require("./routes/listingRoutes");
const orderRoutes = require("./routes/orderRoutes");
const offerRoutes = require("./routes/offerRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const profileRoutes = require("./routes/profileRoutes");
const adminRoutes = require("./routes/adminRoutes");
const adminCommissionRoutes = require("./routes/adminCommissionRoutes");
const supportPanelRoutes = require("./routes/supportPanelRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const sizeRoutes = require("./routes/sizeRoutes");
const colorRoutes = require("./routes/colorRoutes");
const cityRoutes = require("./routes/cityRoutes");
const adRoutes = require("./routes/adRoutes");
const sellerRoutes = require("./routes/sellerRoutes");
const sellerCommissionRoutes = require("./routes/sellerCommissionRoutes");
const cartRoutes = require("./routes/cartRoutes");
const { authRequired } = require("./middleware/auth");
const { uploadsDir } = require("./config/storage");

const app = express();
app.disable("x-powered-by");
if (config.isProduction) {
  // Needed so secure cookies + proxy (e.g. Render/Heroku) work correctly
  app.set("trust proxy", 1);
}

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
  allowedHeaders: ["Content-Type", "X-CSRF-Token"],
  optionsSuccessStatus: 204,
};

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { message: "Too many login attempts, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors(corsOptions));
app.use(morgan("combined"));

const memoryStore = new session.MemoryStore();
let sessionStore = memoryStore;
let redisClient;
if (config.security.session.redisUrl) {
  redisClient = createRedisClient({ url: config.security.session.redisUrl });
  redisClient.on("error", (err) => console.error("Redis error", err));

  const candidateStore = new RedisStore({
    client: redisClient,
    prefix: "sess:",
  });

  redisClient
    .connect()
    .then(() => {
      sessionStore = candidateStore;
      sessionMiddleware.store = candidateStore;
      console.info("Redis session store connected");
    })
    .catch((err) => {
      console.error("Redis connection failed, using in-memory sessions instead", err);
    });
} else {
  // ⚠️ Only for local development. Does not scale or persist.
  console.warn("Using in-memory session store. Configure REDIS_URL for production.");
}

// DEV vs PROD session cookie examples:
// - DEV (localhost/http):   secure: false, sameSite: "lax", domain undefined
// - PROD (HTTPS + domain):  secure: true, sameSite: "none", domain from SESSION_COOKIE_DOMAIN
let frontendOriginProtocol = "http:";
try {
  frontendOriginProtocol = new URL(config.security.frontendOrigin).protocol;
} catch {
  // fallback to default protocol
}

const shouldUseSecureCookies = config.isProduction || frontendOriginProtocol === "https:";
const sessionSameSite = shouldUseSecureCookies ? "none" : "lax";

const sessionCookie = {
  httpOnly: true,
  secure: shouldUseSecureCookies,
  sameSite: sessionSameSite,
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  domain: config.isProduction ? config.security.session.domain : undefined,
};

const sessionMiddleware = session({
  store: sessionStore,
  name: config.security.session.name,
  secret: config.security.session.secret,
  resave: false,
  saveUninitialized: false,
  cookie: sessionCookie,
});

app.use(cookieParser(config.security.session.secret));
app.use(sessionMiddleware);

const jsonLimit = config.security.jsonLimit || "1mb";
app.use(express.json({ limit: jsonLimit }));
app.use(express.urlencoded({ extended: true, limit: jsonLimit }));

const csrfProtection = csurf({
  cookie: false, // Tokens stored in session; session cookie stays HttpOnly
});

const csrfIfMutative = (req, res, next) => {
  const method = req.method?.toUpperCase();
  const isMutative = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
  if (!isMutative) return next();
  return csrfProtection(req, res, next);
};

app.use(csrfIfMutative);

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

app.get("/api/csrf-token", csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

app.get("/me", (req, res) => {
  if (!req.session?.user) {
    return res.status(401).json({ message: "Non authentifié" });
  }
  return res.json({ user: req.session.user });
});

app.post("/api/update-profile", authRequired, (req, res) => {
  // This is a minimal demo endpoint showing session + CSRF enforcement
  return res.json({
    message: "Profile update accepted",
    changes: req.body,
    user: req.session.user,
  });
});

app.use("/auth/login", loginLimiter);
app.use("/api/auth/login", loginLimiter);

app.use("/auth", authRoutes);
app.use("/api/auth", authRoutes);
app.use("/api", profileRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/commissions", adminCommissionRoutes);
app.use("/api/admin/support", supportPanelRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/sizes", sizeRoutes);
app.use("/api/colors", colorRoutes);
app.use("/api/cities", cityRoutes);
app.use("/api/ads", adRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/seller", sellerCommissionRoutes);
app.use("/api/cart", cartRoutes);

app.use((err, req, res, next) => {
  if (err && err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed by CORS policy" });
  }
  if (err && err.code === "EBADCSRFTOKEN") {
    return res
      .status(403)
      .json({ message: "Échec de vérification CSRF : token manquant ou invalide." });
  }
  return next(err);
});

module.exports = app;
