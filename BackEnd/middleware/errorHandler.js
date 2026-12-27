// server/middleware/errorHandler.js
import { ZodError } from "zod";
import { AiError } from "../services/geminiService.js";

export function errorHandler(err, req, res, next) {
  // If response has already started, delegate to default express handler
  if (res.headersSent) {
    return next(err);
  }

  // 1. Zod Validation Errors
  if (err instanceof ZodError) {
    const issues = err.issues || err.errors || [];
    const formatted = issues
      .map((e) => {
        const path = Array.isArray(e.path) && e.path.length > 0 ? e.path.join(".") : "field";
        return `${path}: ${e.message}`;
      })
      .join("; ");

    return res.status(400).json({
      error: {
        code: "VALIDATION",
        message: formatted || "Invalid input data",
        requestId: req.id,
      },
    });
  }

  // 2. Rejected CORS Origin
  if (err.code === "CORS_FORBIDDEN" || err.statusCode === 403) {
    return res.status(403).json({
      error: {
        code: "CORS_FORBIDDEN",
        message: err.message || "Origin not allowed by CORS",
        requestId: req.id,
      },
    });
  }

  // 3. Custom Typed AI Errors
  if (err instanceof AiError) {
    return res.status(err.statusCode || 500).json({
      error: {
        code: err.code || "AI_UNAVAILABLE",
        message: err.message || "An AI generation error occurred",
        requestId: req.id,
      },
    });
  }

  // 4. Syntax error in body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: {
        code: "VALIDATION",
        message: "Invalid JSON payload in request body",
        requestId: req.id,
      },
    });
  }

  // 5. Fallback Generic Error
  const statusCode = err.status || err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";
  console.error(
    JSON.stringify({
      level: "error",
      timestamp: new Date().toISOString(),
      requestId: req.id,
      method: req.method,
      path: req.originalUrl || req.url,
      status: statusCode,
      message: err.message || "Unhandled server error",
    })
  );
  return res.status(statusCode).json({
    error: {
      code: "INTERNAL_ERROR",
      message: isProduction
        ? "An unexpected server error occurred. Please try again later."
        : err.message || "An unexpected server error occurred",
      requestId: req.id,
    },
  });
}
