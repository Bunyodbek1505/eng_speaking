// FILE: controllers/lesson.controller.ts
// Handles start, message, help, end — all lesson endpoints.

import type { Request, Response, NextFunction } from "express";
import {
  startLessonSchema,
  messageLessonSchema,
  helpLessonSchema,
} from "../validation/lesson.validation";
import {
  startLesson,
  sendMessage,
  sendHelp,
  endLesson,
} from "../services/lesson.service";
import { ok, fail } from "../utils/response";

// ─── POST /api/lessons/start ─────────────────────────────────
export const startController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsed = startLessonSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join("; ");
      fail(res, message, 422, "VALIDATION_ERROR");
      return;
    }

    const userId = req.user!.sub;
    const result = await startLesson(userId, parsed.data);
    ok(res, result, 201);
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/lessons/:sessionId/message ────────────────────
export const messageController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsed = messageLessonSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join("; ");
      fail(res, message, 422, "VALIDATION_ERROR");
      return;
    }

    const userId = req.user!.sub;
    const sessionId = req.params.sessionId as string;
    const result = await sendMessage(userId, sessionId, parsed.data.text);
    ok(res, result);
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/lessons/:sessionId/help ───────────────────────
export const helpController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsed = helpLessonSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join("; ");
      fail(res, message, 422, "VALIDATION_ERROR");
      return;
    }

    const userId = req.user!.sub;
    const sessionId = req.params.sessionId as string;
    const result = await sendHelp(userId, sessionId, parsed.data.stuckOn);
    ok(res, result);
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/lessons/:sessionId/end ────────────────────────
export const endController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.sub;
    const sessionId = req.params.sessionId as string;
    await endLesson(userId, sessionId);
    ok(res, null);
  } catch (err) {
    next(err);
  }
};
