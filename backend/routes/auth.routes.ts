import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  registerController,
  loginController,
} from "../controllers/auth.controller";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: { message: "Too many requests", code: "RATE_LIMIT" },
  },
});

// POST /api/auth/register
router.post("/register", authLimiter, registerController);

// POST /api/auth/login
router.post("/login", authLimiter, loginController);

export default router;
