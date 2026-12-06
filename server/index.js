// server/index.js
import dotenv from "dotenv";
dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  console.warn("[PARALLEL] GEMINI_API_KEY not set: AI endpoints return mock data (flagged source: \"mock\").");
}

import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import universeRoutes from "./routes/universeRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 5000;
const IS_PROD = process.env.NODE_ENV === "production";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || (IS_PROD ? "" : "*");
if (IS_PROD && !CLIENT_ORIGIN) {
  console.warn("[PARALLEL] CLIENT_ORIGIN is not set; cross-origin requests will be rejected.");
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

// Middleware
app.use(
  cors({
    origin: CLIENT_ORIGIN || false,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));

// Rate Limiter per docs/AI_INTEGRATION.md (20 requests per 15 minutes per IP for AI endpoints, relaxed in dev)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMIT",
      message: "Too many requests to the multiverse generator. Please take a moment and try again shortly.",
    },
  },
});

app.use("/api/", limiter);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    mock: !process.env.GEMINI_API_KEY || process.env.MOCK_AI === "true",
    timestamp: new Date().toISOString(),
  });
});

// AI Universe Routes
app.use("/api/universe", universeRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Unknown API endpoint" } });
});

// Centralized error handler
app.use(errorHandler);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`PARALLEL Server listening on http://0.0.0.0:${PORT}`);
});

export default app;
