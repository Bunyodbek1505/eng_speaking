import type { LanguageCode } from '../constants/languages';
import { http } from '@/lib/http';

// ── Payload / Response types ─────────────────────────────────

export interface StartLessonPayload {
  language: LanguageCode;
  helpLanguage?: LanguageCode;
  level: string;
  role: string;
  topic: string;
  durationMin: number;
}

export interface StartLessonResult {
  sessionId: string;
  lessonToken: string;
  expiresAt: string;
  opener: string;
}

export interface MessageResult {
  reply: string;
  mode: 'normal';
}

export interface HelpResult {
  helpText: string;
  mode: 'help';
}

// ── API functions ────────────────────────────────────────────

export async function startLessonApi(
  payload: StartLessonPayload,
): Promise<StartLessonResult> {
  const res = await http.post<{ ok: boolean; data: StartLessonResult }>(
    'lessons/start',
    payload,
  );
  return res.data.data;
}

export async function sendMessageApi(
  sessionId: string,
  token: string,
  text: string,
): Promise<MessageResult> {
  const res = await http.post<{ ok: boolean; data: MessageResult }>(
    `lessons/${sessionId}/message`,
    { text },
    { timeout: 30_000, headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data.data;
}

export type CoachingRequest = { action: 'translate' | 'explain'; text: string };

export async function sendHelpApi(
  sessionId: string,
  token: string,
  request: CoachingRequest | { stuckOn?: string } = {},
): Promise<HelpResult> {
  const res = await http.post<{ ok: boolean; data: HelpResult }>(
    `lessons/${sessionId}/help`,
    request,
    { timeout: 30_000, headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data.data;
}

export async function endLessonApi(sessionId: string, token: string): Promise<void> {
  await http.post(`lessons/${sessionId}/end`, {}, { headers: { Authorization: `Bearer ${token}` } });
}
