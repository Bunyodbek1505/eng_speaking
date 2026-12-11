// FILE: services/lesson.service.ts
import { randomUUID } from "node:crypto";
import { memoryStore, type SessionState } from "../utils/memoryStore.util";
import { expiresAt } from "../utils/time.util";
import { generateReply } from "./groq.service";
import {
  buildNormalMessages,
  buildHelpMessages,
  buildCoachingMessages,
} from "./promptBuilder.service";
import {
  buildFallbackHelp,
  buildOpeningReply,
  buildFallbackReply,
} from "./fallbackLesson.service";
import { AppError } from "../utils/errors";
import type { HelpLessonInput, StartLessonInput } from "../validation/lesson.validation";

// ─── Start ───────────────────────────────────────────────────

export interface StartResult {
  sessionId: string;
  lessonToken: string;
  expiresAt: string;
  opener: string;
}

export const startLesson = async (
  input: StartLessonInput,
): Promise<StartResult> => {
  const sessionId = randomUUID();
  const lessonToken = randomUUID();
  const expires = expiresAt(input.durationMin);

  const session: SessionState = {
    sessionId,
    lessonToken,
    language: input.language,
    helpLanguage: input.helpLanguage,
    level: input.level,
    role: input.role,
    topic: input.topic,
    durationMin: input.durationMin,
    expiresAt: expires,
    context: [],
  };

  memoryStore.set(session);
  const opener = buildOpeningReply(session);
  memoryStore.pushTurn(sessionId, { sender: "ai", text: opener });

  return { sessionId, lessonToken, expiresAt: expires.toISOString(), opener };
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

const normalizeQuestion = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}?\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const extractLastQuestion = (value: string): string | null => {
  const matches = value.match(/[^?]*\?/g);
  if (!matches || matches.length === 0) return null;
  return matches[matches.length - 1]?.trim() ?? null;
};

// ─── Message ─────────────────────────────────────────────────

export interface MessageResult {
  reply: string;
  mode: "normal";
}

export const sendMessage = async (
  lessonToken: string,
  sessionId: string,
  text: string,
): Promise<MessageResult> => {
  const session = getValidSession(lessonToken, sessionId);

  // Build prompt and call Groq — limit tokens based on level
  const maxTokens = getMaxTokensForLevel(session.level);
  const messages = buildNormalMessages(session, text);
  let reply: string;

  try {
    reply = await generateReply(messages, { maxTokens });
  } catch {
    reply = buildFallbackReply(session, text);
  }

  const lastAiReply = [...session.context]
    .reverse()
    .find((turn) => turn.sender === "ai")?.text;
  const recentAiQuestions = session.context
    .filter((turn) => turn.sender === "ai")
    .map((turn) => extractLastQuestion(turn.text))
    .filter((value): value is string => Boolean(value))
    .map((value) => normalizeQuestion(value));
  const currentQuestion = extractLastQuestion(reply);

  if (
    lastAiReply &&
    lastAiReply.trim().toLowerCase() === reply.trim().toLowerCase()
  ) {
    reply = buildFallbackReply(session, text);
  }

  if (
    currentQuestion &&
    recentAiQuestions.includes(normalizeQuestion(currentQuestion))
  ) {
    reply = buildFallbackReply(session, text);
  }

  memoryStore.pushTurn(sessionId, { sender: "user", text });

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
  lessonToken: string,
  sessionId: string,
  input: HelpLessonInput = {},
): Promise<HelpResult> => {
  const session = getValidSession(lessonToken, sessionId);

  if (input.action) {
    if (input.action === "translate" && session.language === session.helpLanguage) {
      return { helpText: input.text, mode: "help" };
    }
    const messages = buildCoachingMessages(session, input.action, input.text);
    try {
      const helpText = await generateReply(messages, { maxTokens: 480, coaching: true });
      return { helpText, mode: "help" };
    } catch {
      throw new AppError("Language coaching is temporarily unavailable", 503, "COACHING_UNAVAILABLE");
    }
  }

  const stuckOn = input.stuckOn;
  const messages = buildHelpMessages(session, stuckOn);
  let helpText: string;

  try {
    helpText = await generateReply(messages, { maxTokens: 250, coaching: true });
  } catch {
    helpText = buildFallbackHelp(session, stuckOn);
  }

  // Help responses are NOT added to context (ephemeral within ephemeral)
  return { helpText, mode: "help" };
};

// ─── End ─────────────────────────────────────────────────────

export const endLesson = async (
  lessonToken: string,
  sessionId: string,
): Promise<void> => {
  const session = memoryStore.get(sessionId);

  // Only the session owner can end it (or it may already be gone)
  if (session && session.lessonToken !== lessonToken) {
    throw new AppError("Session does not belong to you", 403, "FORBIDDEN");
  }

  memoryStore.delete(sessionId);

};

// ─── Helpers ─────────────────────────────────────────────────

/**
 * Fetch session, verify ownership and expiry.
 * Throws AppError on failure.
 */
const getValidSession = (lessonToken: string, sessionId: string): SessionState => {
  const session = memoryStore.get(sessionId);

  if (!session) {
    throw new AppError("Session not found", 404, "SESSION_NOT_FOUND");
  }

  if (session.lessonToken !== lessonToken) {
    throw new AppError("Session does not belong to you", 403, "FORBIDDEN");
  }

  if (memoryStore.isExpired(session)) {
    memoryStore.delete(sessionId);
    throw new AppError("Session has expired", 410, "SESSION_EXPIRED");
  }

  return session;
};
