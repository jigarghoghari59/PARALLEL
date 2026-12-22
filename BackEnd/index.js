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
import accountRoutes from "./routes/accountRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { DEFAULT_GEMINI_MODEL } from "./services/geminiService.js";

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
const parseOrigins = (raw) =>
  (raw || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const envOrigins = parseOrigins(process.env.CLIENT_ORIGIN);

const allowedOrigins = new Set([
  "http://localhost:5173",
  "https://parallell.vercel.app",
  ...(IS_PROD ? [] : ["http://localhost:3000"]),
  ...envOrigins,
]);

// Optional strict Vercel preview-origin validator (never allows all *.vercel.app)
// Example: VERCEL_PREVIEW_PREFIX=parallel-app matches https://parallel-app-<hash>.vercel.app
const vercelPreviewPrefix = (process.env.VERCEL_PREVIEW_PREFIX || "").trim();
const vercelPreviewRegex = vercelPreviewPrefix
  ? new RegExp(
      `^https://${vercelPreviewPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-[a-z0-9-]+\\.vercel\\.app$`
    )
  : null;

function isOriginAllowed(origin) {
  const normalized = origin.replace(/\/+$/, "");
  if (allowedOrigins.has(normalized)) return true;
  if (vercelPreviewRegex && vercelPreviewRegex.test(normalized)) return true;
  return false;
}

const app = express();

// Trust reverse proxy (Render, etc.) — ensures real client IP is used for rate limiting
app.set("trust proxy", 1);

// Security headers
app.use(helmet());

// Request ID + structured JSON logs
app.use(requestLogger);

// CORS
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow no-origin requests (server-to-server, curl) only in development
      if (!origin) {
        return callback(null, !IS_PROD);
      }
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      const corsError = new Error("Origin not allowed by CORS");
      corsError.statusCode = 403;
      corsError.code = "CORS_FORBIDDEN";
      return callback(corsError);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    exposedHeaders: ["X-Request-Id"],
  })
);

// Body parser — 100kb limit (inputs are short text)
app.use(express.json({ limit: "100kb" }));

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
    model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    timestamp: new Date().toISOString(),
  });
});

// Apply general limiter to remaining /api/ routes
app.use("/api/", generalLimiter);

// AI Universe Routes — daily quota is applied per route AFTER crisis check & input validation
app.use("/api/universe", aiLimiter, universeRoutes);

// Authenticated account management routes (JWT verified via requireAuth)
app.use("/api/account", accountRoutes);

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
