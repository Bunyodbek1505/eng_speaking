// FILE: routes/lesson.routes.ts
// Guest lessons share an IP rate limit.

import { Router } from "express";
import { rateLimitUser } from "../middlewares/rateLimitUser.middleware";
import {
  startController,
  messageController,
  helpController,
  endController,
} from "../controllers/lesson.controller";

const router = Router();

router.use(rateLimitUser);

// POST /api/lessons/start
router.post("/start", startController);

// POST /api/lessons/:sessionId/message  (rate-limited)
router.post("/:sessionId/message", messageController);

// POST /api/lessons/:sessionId/help     (rate-limited)
router.post("/:sessionId/help", helpController);

// POST /api/lessons/:sessionId/end
router.post("/:sessionId/end", endController);

export default router;
