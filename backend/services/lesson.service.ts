// FILE: services/lesson.service.ts
// Ephemeral lesson business logic.
// All session data lives in MemoryStore — nothing written to DB
// except lightweight lastLessonMeta on the User document.

import { randomUUID } from "node:crypto";
import { memoryStore, type SessionState } from "../utils/memoryStore.util";
import { expiresAt } from "../utils/time.util";
import { generateReply } from "./groq.service";
import {
  buildNormalMessages,
  buildHelpMessages,
} from "./promptBuilder.service";
import { UserModel } from "../models/user.model";
import { AppError } from "../utils/errors";
import type { StartLessonInput } from "../validation/lesson.validation";

// ─── Start ───────────────────────────────────────────────────

export interface StartResult {
  sessionId: string;
  expiresAt: string;
}

export const startLesson = async (
  userId: string,
  input: StartLessonInput,
): Promise<StartResult> => {
  const sessionId = randomUUID();
  const expires = expiresAt(input.durationMin);

  const session: SessionState = {
    sessionId,
    userId,
    language: input.language,
    level: input.level,
    role: input.role,
    topic: input.topic,
    durationMin: input.durationMin,
    expiresAt: expires,
    context: [],
  };

  memoryStore.set(session);

  // Save lightweight meta to user (non-blocking, fire & forget)
  UserModel.findByIdAndUpdate(userId, {
    lastLessonMeta: {
      level: input.level,
      language: input.language,
      role: input.role,
      topic: input.topic,
      durationMin: input.durationMin,
      startedAt: new Date(),
    },
  }).catch((err: unknown) => {
    console.error("[lesson.service] Failed to save lastLessonMeta:", err);
  });

  return { sessionId, expiresAt: expires.toISOString() };
};

// ─── Token limits per level (shorter = more natural voice conversation) ──
const getMaxTokensForLevel = (level: string): number => {
  switch (level) {
    case "A1": return 60;
    case "A2": return 80;
    case "B1": return 120;
    case "B2": return 150;
    case "C1": return 180;
    case "C2": return 200;
    default: return 100;
  }
};

// ─── Message ─────────────────────────────────────────────────

export interface MessageResult {
  reply: string;
  mode: "normal";
}

export const sendMessage = async (
  userId: string,
  sessionId: string,
  text: string,
): Promise<MessageResult> => {
  const session = getValidSession(userId, sessionId);

  // Push user turn into context
  memoryStore.pushTurn(sessionId, { sender: "user", text });

  // Build prompt and call Groq — limit tokens based on level
  const maxTokens = getMaxTokensForLevel(session.level);
  const messages = buildNormalMessages(session, text);
  const reply = await generateReply(messages, { maxTokens });

  // Push AI reply into context
  memoryStore.pushTurn(sessionId, { sender: "ai", text: reply });

  return { reply, mode: "normal" };
};

// ─── Help ────────────────────────────────────────────────────

export interface HelpResult {
  helpText: string;
  mode: "help";
}

export const sendHelp = async (
  userId: string,
  sessionId: string,
  stuckOn?: string,
): Promise<HelpResult> => {
  const session = getValidSession(userId, sessionId);

  const messages = buildHelpMessages(session, stuckOn);
  const helpText = await generateReply(messages, { maxTokens: 250 });

  // Help responses are NOT added to context (ephemeral within ephemeral)
  return { helpText, mode: "help" };
};

// ─── End ─────────────────────────────────────────────────────

export const endLesson = async (
  userId: string,
  sessionId: string,
): Promise<void> => {
  const session = memoryStore.get(sessionId);

  // Only the session owner can end it (or it may already be gone)
  if (session && session.userId !== userId) {
    throw new AppError("Session does not belong to you", 403, "FORBIDDEN");
  }

  memoryStore.delete(sessionId);

  // Optionally save lesson-end timestamp
  UserModel.findByIdAndUpdate(userId, {
    "lastLessonMeta.endedAt": new Date(),
  }).catch((err: unknown) => {
    console.error("[lesson.service] Failed to save endedAt:", err);
  });
};

// ─── Helpers ─────────────────────────────────────────────────

/**
 * Fetch session, verify ownership and expiry.
 * Throws AppError on failure.
 */
const getValidSession = (userId: string, sessionId: string): SessionState => {
  const session = memoryStore.get(sessionId);

  if (!session) {
    throw new AppError("Session not found", 404, "SESSION_NOT_FOUND");
  }

  if (session.userId !== userId) {
    throw new AppError("Session does not belong to you", 403, "FORBIDDEN");
  }

  if (memoryStore.isExpired(session)) {
    memoryStore.delete(sessionId);
    throw new AppError("Session has expired", 410, "SESSION_EXPIRED");
  }

  return session;
};
