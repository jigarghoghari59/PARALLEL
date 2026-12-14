// server/index.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localEnvPath = path.join(__dirname, ".env");
const rootEnvPath = path.resolve(__dirname, "..", ".env");
const envPath = fs.existsSync(localEnvPath) ? localEnvPath : rootEnvPath;
dotenv.config({ path: envPath });

import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import universeRoutes from "./routes/universeRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const IS_PROD = process.env.NODE_ENV === "production";
const PORT = process.env.PORT || 5000;

// --- Safe startup log (reveals no secret values) ---
if (process.env.GEMINI_API_KEY) {
  console.log("Gemini AI configured: key present");
} else if (process.env.MOCK_AI === "true") {
  console.log("Gemini AI configured: mock mode");
} else {
  console.log("Gemini AI configured: no key" + (IS_PROD ? " — WARNING: AI calls will fail in production" : ""));
}

// --- CORS origins ---
let corsOrigins;
if (IS_PROD) {
  if (!process.env.CLIENT_ORIGIN) {
    console.error("[PARALLEL] FATAL: CLIENT_ORIGIN is required in production. Exiting.");
    process.exit(1);
  }
  corsOrigins = process.env.CLIENT_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean);
} else {
  corsOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
    : ["http://localhost:5173", "http://localhost:3000"];
}

const app = express();

// Trust reverse proxy (Render, etc.) — ensures real client IP is used for rate limiting
app.set("trust proxy", 1);

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow no-origin requests (server-to-server, curl) only in development
      if (!origin) {
        return callback(null, !IS_PROD);
      }
      if (corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parser — 100kb limit (inputs are short text)
app.use(express.json({ limit: "100kb" }));

// --- Daily AI cap (in-memory, resets at 00:00 UTC) ---
const DAILY_AI_LIMIT = parseInt(process.env.DAILY_AI_LIMIT, 10) || 300;
let dailyCounter = 0;
let dailyResetDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC

function dailyCapMiddleware(req, res, next) {
  const todayUtc = new Date().toISOString().slice(0, 10);
  if (todayUtc !== dailyResetDate) {
    dailyCounter = 0;
    dailyResetDate = todayUtc;
  }
  if (dailyCounter >= DAILY_AI_LIMIT) {
    return res.status(429).json({
      error: {
        code: "AI_CAPACITY",
        message: "The multiverse engine has reached its daily capacity. Please try again tomorrow.",
      },
    });
  }
  dailyCounter++;
  next();
}

// --- General limiter (all /api/ routes; generous limit) ---
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: IS_PROD ? 300 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMIT",
      message: "Too many requests. Please try again later.",
    },
  },
});

// --- Stricter AI limiter for universe POST routes ---
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: IS_PROD ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMIT",
      message: "Too many requests to the multiverse generator. Please take a moment and try again shortly.",
    },
  },
});

// Health check — under general limiter only, never touched by AI limiter
app.get("/api/health", generalLimiter, (req, res) => {
  res.json({
    status: "ok",
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    timestamp: new Date().toISOString(),
  });
});

// Apply general limiter to remaining /api/ routes
app.use("/api/", generalLimiter);

// AI Universe Routes — with AI limiter + daily cap
app.use("/api/universe", aiLimiter, dailyCapMiddleware, universeRoutes);

// Centralized error handler
app.use(errorHandler);

let serverInstance = null;
if (process.env.NODE_ENV !== "test") {
  serverInstance = app.listen(PORT, "0.0.0.0", () => {
    console.log(`PARALLEL Server listening on http://0.0.0.0:${PORT}`);
  });
}

export { serverInstance };
export default app;
