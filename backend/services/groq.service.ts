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
export const generateReply = async (
  messages: ChatMessage[],
): Promise<string> => {
  const response = await groq.chat.completions.create({
    // llama-3.3-70b-versatile follows system-prompt instructions reliably,
    // including strict level/vocabulary control (8b-instant often ignores them).
    model: "llama-3.3-70b-versatile",
    messages,
    max_tokens: 300,
    temperature: 0.6,
    presence_penalty: 0.2,
  });

  const text = response.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("Empty response from Groq");
  }
  return text;
};
