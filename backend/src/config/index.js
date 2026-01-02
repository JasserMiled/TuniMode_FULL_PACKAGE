const dotenv = require("dotenv");

dotenv.config();

const requiredEnvVars = ["DATABASE_URL", "SESSION_SECRET"];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);

if (missingEnvVars.length) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(", ")}`);
}

const parseBoolean = (value) => value === "true" || value === "1";
const optionalBoolean = (value) =>
  value === undefined || value === "" ? undefined : parseBoolean(value);
const parseCsv = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const environment = process.env.NODE_ENV === "production" ? "production" : "development";
const isProduction = environment === "production";

const devFrontendOrigin = "http://localhost:3000";
const resolvedFrontendOrigin = process.env.FRONTEND_ORIGIN || devFrontendOrigin;

const config = {
  environment,
  isProduction,
  server: {
    port: Number(process.env.PORT) || 8080,
  },
  db: {
    url: process.env.DATABASE_URL,
    ssl: optionalBoolean(process.env.DATABASE_SSL),
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined,
    secure: optionalBoolean(process.env.SMTP_SECURE),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
  },
  shipping: {
    defaultPrice: process.env.DEFAULT_SHIPPING_PRICE
      ? Number(process.env.DEFAULT_SHIPPING_PRICE)
      : 0,
  },
  security: {
    corsOrigins: parseCsv(process.env.CORS_ORIGINS || resolvedFrontendOrigin),
    jsonLimit: process.env.JSON_BODY_LIMIT || "1mb",
    session: {
      secret: process.env.SESSION_SECRET,
      name: process.env.SESSION_NAME || "sid",
      redisUrl: process.env.REDIS_URL,
      domain: process.env.SESSION_COOKIE_DOMAIN,
    },
    frontendOrigin: resolvedFrontendOrigin,
  },
};

module.exports = config;
