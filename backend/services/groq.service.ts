// FILE: services/groq.service.ts
// ──────────────────────────────────────────────────────────────
// Why groq-sdk?
//   1) Direct Groq REST wrapper — zero extra abstractions.
//   2) Lighter than the ai + @ai-sdk/groq combo for a backend
//      that only needs a single chat-completion call.
//   3) Matches the OpenAI-compatible chat interface we need.
// ──────────────────────────────────────────────────────────────

import Groq from "groq-sdk";
import { env } from "../config/env";

const groq = new Groq({ apiKey: env.GROQ_API_KEY });

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Sends a chat-completion request to Groq and returns the reply text.
 *
 * @param messages  Full message array (system + context + user message)
 * @returns         The assistant's reply string
 */
/**
 * Patterns that indicate the AI started self-talking (generating the
 * student's reply or a second turn). We truncate everything from the
 * FIRST match onward.
 */
const SELF_TALK_PATTERNS = [
  /\n\s*(Student|User|Human|Me|Learner|You)\s*:/i,
  /\n\s*(AI|Assistant|Teacher|Tutor|Bot|Interviewer)\s*:/i,
  /\n\s*\*\*(Student|User|You)\*\*\s*:/i,
  /\n---/,
  /\n\*\*Your turn/i,
  /\n\(waiting/i,
  /\n\(The student/i,
  /\nNow it'?s your turn/i,
  /\nYour response:/i,
  /\nPossible answer:/i,
  /\nExample response:/i,
  /\nYou could say:/i,
  /\nFor example,? you/i,
];

/**
 * Strip any self-talk from the AI response.
 * If the AI wrote more than one conversational turn, keep only the first.
 */
const sanitizeReply = (raw: string): string => {
  let text = raw;

  // 1. Cut at the earliest self-talk pattern
  for (const pattern of SELF_TALK_PATTERNS) {
    const match = pattern.exec(text);
    if (match && match.index !== undefined) {
      text = text.slice(0, match.index).trim();
    }
  }

  // 2. If the reply has 2+ question marks, it might contain a second turn.
  //    Keep everything up to and including the FIRST question mark,
  //    plus at most one short follow-up sentence.
  const qCount = (text.match(/\?/g) || []).length;
  if (qCount >= 2) {
    // Find the first question mark
    const firstQ = text.indexOf("?");
    // Look for a second question mark after the first
    const secondQ = text.indexOf("?", firstQ + 1);
    // Keep only up to the first question if the second question is far away
    // (likely a new turn), or the text between them looks like a new speaker
    const between = text.slice(firstQ + 1, secondQ);
    if (between.length > 80 || /\n/.test(between)) {
      text = text.slice(0, firstQ + 1).trim();
    }
  }

  // 3. If after cleanup we have nothing, fall back to raw
  if (!text || text.length < 5) {
    // Last resort: take everything up to first question mark from raw
    const qIdx = raw.indexOf("?");
    text = qIdx > 0 ? raw.slice(0, qIdx + 1).trim() : raw.trim();
  }

  return text;
};

export const generateReply = async (
  messages: ChatMessage[],
  opts?: { maxTokens?: number },
): Promise<string> => {
  try {
    const response = await groq.chat.completions.create({
      // llama-3.3-70b-versatile follows system-prompt instructions reliably,
      // including strict level/vocabulary control (8b-instant often ignores them).
      model: "llama-3.3-70b-versatile",
      messages,
      max_tokens: opts?.maxTokens ?? 120,
      temperature: 0.55,
      presence_penalty: 0.45,
      frequency_penalty: 0.55,
      stop: [
        "Student:",
        "User:",
        "Human:",
        "Me:",
        "Learner:",
        "\n\n\n",
      ],
    });

    const raw = response.choices?.[0]?.message?.content?.trim();
    if (!raw) {
      console.error("[Groq] Empty response from API. Response:", JSON.stringify(response, null, 2));
      throw new Error("Empty response from Groq");
    }

    // Post-process: strip any self-talk the model generated
    const cleaned = sanitizeReply(raw);
    console.log("[Groq] Raw reply:", raw.slice(0, 100));
    console.log("[Groq] Cleaned reply:", cleaned.slice(0, 100));
    return cleaned;
  } catch (error) {
    console.error("[Groq] API Error:", error);
    throw error;
  }
};
