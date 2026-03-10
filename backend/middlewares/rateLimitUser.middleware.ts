// FILE: middlewares/rateLimitUser.middleware.ts
// Per-userId rate limiter: 30 requests / minute.
// Uses express-rate-limit with a custom keyGenerator that reads req.user.sub.

import rateLimit, { ipKeyGenerator } from "express-rate-limit";

/**
 * 30 req/min per authenticated userId.
 * Apply to message & help endpoints (after auth middleware).
 */
export const rateLimitUser = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,

  // Key by userId (set by auth middleware)
  keyGenerator: (req) => req.user?.sub ?? ipKeyGenerator(req.ip ?? ""),

  message: {
    ok: false,
    error: {
      code: "RATE_LIMIT",
      message: "Too many requests — please wait a moment before trying again.",
    },
  },
});
