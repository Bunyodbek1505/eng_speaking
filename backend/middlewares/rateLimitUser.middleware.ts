import rateLimit from "express-rate-limit";

export const rateLimitUser = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    ok: false,
    error: {
      code: "RATE_LIMIT",
      message: "Too many requests — please wait a moment before trying again.",
    },
  },
});
