const dotenv = require("dotenv");

dotenv.config();

const requiredEnvVars = ["DATABASE_URL", "JWT_SECRET"];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);

if (missingEnvVars.length) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(", ")}`);
}

const parseBoolean = (value) => value === "true" || value === "1";
const optionalBoolean = (value) =>
  value === undefined || value === "" ? undefined : parseBoolean(value);

const config = {
  server: {
    port: Number(process.env.PORT) || 4000,
  },
  db: {
    url: process.env.DATABASE_URL,
    ssl: optionalBoolean(process.env.DATABASE_SSL),
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined,
    secure: optionalBoolean(process.env.SMTP_SECURE),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
  },
};

module.exports = config;
