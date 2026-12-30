// BackEnd/middleware/requestLogger.js
import crypto from "node:crypto";

const SAFE_REQUEST_ID_RE = /^[a-zA-Z0-9._-]{1,64}$/;

export function requestLogger(req, res, next) {
  const incomingId = req.get("x-request-id");
  const requestId =
    incomingId && SAFE_REQUEST_ID_RE.test(incomingId)
      ? incomingId
      : crypto.randomUUID();

  req.id = requestId;
  res.setHeader("X-Request-Id", requestId);

  const startedAt = Date.now();
  res.on("finish", () => {
    const entry = {
      level: res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
      timestamp: new Date().toISOString(),
      requestId,
      method: req.method,
      path: req.originalUrl || req.url,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
    };
    const line = JSON.stringify(entry);
    if (entry.level === "error") {
      console.error(line);
    } else if (entry.level === "warn") {
      console.warn(line);
    } else {
      console.log(line);
    }
  });

  next();
}
