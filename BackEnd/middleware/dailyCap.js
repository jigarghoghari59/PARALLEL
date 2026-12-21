// BackEnd/middleware/dailyCap.js

const DAILY_AI_LIMIT = parseInt(process.env.DAILY_AI_LIMIT, 10) || 300;
let dailyCounter = 0;
let dailyResetDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC

export function dailyCapMiddleware(req, res, next) {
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
        requestId: req.id,
      },
    });
  }

  dailyCounter += 1;
  next();
}
