// FILE: validation/lesson.validation.ts
// Zod schemas for lesson endpoints.

import { z } from "zod";

// ── Shared enums ──────────────────────────────────────────────
import { languageCodes } from "../config/lessonLanguages";

const languageEnum = z.enum(languageCodes);
const levelEnum = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);
const roleEnum = z.enum(["teacher", "friend", "interviewer"]);

// ── POST /api/lessons/start ───────────────────────────────────
export const startLessonSchema = z.object({
  language: languageEnum,
  helpLanguage: languageEnum.default("uz"),
  level: levelEnum,
  role: roleEnum,
  topic: z
    .string()
    .min(2, "Topic must be at least 2 characters")
    .max(200, "Topic is too long"),
  durationMin: z
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute")
    .max(60, "Duration cannot exceed 60 minutes"),
});

export type StartLessonInput = z.infer<typeof startLessonSchema>;

// ── POST /api/lessons/:sessionId/message ──────────────────────
export const messageLessonSchema = z.object({
  text: z
    .string()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long"),
});

export type MessageLessonInput = z.infer<typeof messageLessonSchema>;

// ── POST /api/lessons/:sessionId/help ─────────────────────────
export const helpLessonSchema = z.union([
  z.object({ action: z.enum(["translate", "explain"]), text: z.string().trim().min(1).max(4000) }),
  z.object({ action: z.undefined().optional(), stuckOn: z.string().max(500).optional() }),
]);

export type HelpLessonInput = z.infer<typeof helpLessonSchema>;
