import type { LanguageCode } from '../constants/languages';
import type { LucideIcon } from 'lucide-react';

// ── Chat ───────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
}

// ── Lesson Configuration ───────────────────────────────────────────

export interface LessonConfig {
  language: LanguageCode;
  helpLanguage: LanguageCode;
  level: string;
  topic: string;
  duration: number;
}

// ── Settings ───────────────────────────────────────────────────────

export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface LessonSettings {
  speed: SpeechSpeed;
  autoListen: boolean;
  showTranslation: boolean;
}

// ── Topic Selection ────────────────────────────────────────────────

export interface Level {
  code: string;
  label: string;
  description: string;
}

export interface TopicCategory {
  category: string;
  subtitle: string;
  icon: LucideIcon;
  topics: string[];
}

// ── Help Panel ─────────────────────────────────────────────────────

export interface VocabularyItem {
  word: string;
  translation: string;
}

// ── Validation ─────────────────────────────────────────────────────

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// ── API Response Types ─────────────────────────────────────────────

export interface StartLessonResponse {
  sessionId: string;
  expiresAt: string;
}

export interface MessageResponse {
  reply: string;
  mode: 'normal';
}

export interface HelpResponse {
  helpText: string;
  mode: 'help';
}
