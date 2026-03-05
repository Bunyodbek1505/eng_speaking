// FILE: routes/lesson.routes.ts
// All lesson endpoints — JWT protected, rate-limited.

import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { rateLimitUser } from "../middlewares/rateLimitUser.middleware";
import {
  startController,
  messageController,
  helpController,
  endController,
} from "../controllers/lesson.controller";

const router = Router();

// All routes require authentication
router.use(authenticate);

// POST /api/lessons/start
router.post("/start", startController);

// POST /api/lessons/:sessionId/message  (rate-limited)
router.post("/:sessionId/message", rateLimitUser, messageController);

// POST /api/lessons/:sessionId/help     (rate-limited)
router.post("/:sessionId/help", rateLimitUser, helpController);

// POST /api/lessons/:sessionId/end
router.post("/:sessionId/end", endController);

export default router;
