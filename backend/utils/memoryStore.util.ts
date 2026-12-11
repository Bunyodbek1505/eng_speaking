// FILE: utils/memoryStore.util.ts
// In-memory session store using Map with TTL cleanup.
// Sessions are ephemeral — no DB persistence.

import type { LanguageCode } from "../config/lessonLanguages";

export interface ContextTurn {
  sender: "user" | "ai";
  text: string;
}

export interface SessionState {
  sessionId: string;
  lessonToken: string;
  language: LanguageCode;
  helpLanguage: LanguageCode;
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  role: "teacher" | "friend" | "interviewer";
  topic: string;
  durationMin: number;
  expiresAt: Date;
  /** Rolling window of last N turns (memory only, never DB) */
  context: ContextTurn[];
}

/** Max turns kept in context to save tokens */
const MAX_CONTEXT_TURNS = 8;

/** How often the cleanup timer runs (every 60 s) */
const CLEANUP_INTERVAL_MS = 60_000;

class MemoryStore {
  private sessions = new Map<string, SessionState>();

  constructor() {
    // Periodic cleanup of expired sessions
    setInterval(() => this.purgeExpired(), CLEANUP_INTERVAL_MS).unref();
  }

  /** Create / overwrite a session */
  set(session: SessionState): void {
    this.sessions.set(session.sessionId, session);
  }

  /** Get a session by sessionId (returns undefined if missing) */
  get(sessionId: string): SessionState | undefined {
    return this.sessions.get(sessionId);
  }

  /** Delete a session immediately */
  delete(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /** Push a turn into the rolling context window */
  pushTurn(sessionId: string, turn: ContextTurn): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;
    session.context.push(turn);
    // Keep only the last N turns
    if (session.context.length > MAX_CONTEXT_TURNS) {
      session.context = session.context.slice(-MAX_CONTEXT_TURNS);
    }
  }

  /** Check whether a session has expired */
  isExpired(session: SessionState): boolean {
    return new Date() >= session.expiresAt;
  }

  /** Remove all expired sessions */
  private purgeExpired(): void {
    const now = new Date();
    for (const [id, session] of this.sessions) {
      if (now >= session.expiresAt) {
        this.sessions.delete(id);
      }
    }
  }
}

/** Singleton instance */
export const memoryStore = new MemoryStore();
