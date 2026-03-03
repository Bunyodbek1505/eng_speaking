import { MessageSquare, Briefcase, Plane, GraduationCap, Heart, Palette } from 'lucide-react';
import type { Level, TopicCategory, LessonSettings, VocabularyItem } from '../types/lesson';

// ── Levels ─────────────────────────────────────────────────────────

export const LEVELS: Level[] = [
  { code: 'A1', label: 'Beginner', description: 'Greetings and basic topics' },
  { code: 'A2', label: 'Elementary', description: 'Understand frequently used expressions' },
  { code: 'B1', label: 'Intermediate', description: 'Can discuss topics and personal details' },
  { code: 'B2', label: 'Upper Int.', description: 'Complex text and technical talk' },
  { code: 'C1', label: 'Advanced', description: 'Fluent and spontaneous expression' },
  { code: 'C2', label: 'Mastery', description: 'Practically like complex speech' },
];

export const LEVEL_CODES = LEVELS.map((l) => l.code);

// ── Durations (minutes) ───────────────────────────────────────────

export const DURATIONS = [5, 15, 30, 60] as const;

// ── Default Lesson Settings ───────────────────────────────────────

export const DEFAULT_SETTINGS: LessonSettings = {
  speed: 'normal',
  autoListen: true,
  showTranslation: true,
  language: 'uz',
};

// ── Example Topics ────────────────────────────────────────────────

export const EXAMPLE_TOPICS: TopicCategory[] = [
  {
    category: 'Daily Conversation',
    subtitle: 'Small talk, hobbies, family',
    icon: MessageSquare,
    topics: [
      'Ordering food at a restaurant',
      'Asking for directions on the street',
      'Making small talk with a neighbor',
      'Calling to make a doctor appointment',
    ],
  },
  {
    category: 'Business & Professional',
    subtitle: 'Interviews, meetings, emails',
    icon: Briefcase,
    topics: [
      'Job interview preparation',
      'Presenting a project to your team',
      'Negotiating a salary raise',
      'Writing a professional email',
    ],
  },
  {
    category: 'Travel & Tourism',
    subtitle: 'Airports, hotels, sightseeing',
    icon: Plane,
    topics: [
      'Checking in at a hotel',
      'Going through airport security',
      'Renting a car abroad',
      'Dealing with lost luggage',
    ],
  },
  {
    category: 'Academic English',
    subtitle: 'Essays, lectures, research',
    icon: GraduationCap,
    topics: [
      'Discussing a research paper',
      'Asking questions in a lecture',
      'Group project collaboration',
      'Applying to a university',
    ],
  },
  {
    category: 'Social & Culture',
    subtitle: 'Hobbies, movies, traditions',
    icon: Heart,
    topics: [
      'Talking about hobbies and interests',
      'Discussing movies and TV shows',
      'Celebrating holidays and traditions',
      'Making plans with friends',
    ],
  },
  {
    category: 'Creative & Fun',
    subtitle: 'Stories, debates, roleplay',
    icon: Palette,
    topics: [
      'Describing your dream vacation',
      'Role-playing a superhero interview',
      'Debating: cats vs dogs',
      'Telling a story from your childhood',
    ],
  },
];

// ── AI-generated topic pool (simulation – replace with API) ───────

export const AI_GENERATED_TOPICS = [
  'Discussing the impact of social media on daily life',
  'Planning a surprise birthday party for a friend',
  'Explaining your favorite recipe to someone',
  'Talking about your career goals and aspirations',
  'Describing a memorable travel experience',
];

// ── Demo / placeholder data (replace with real API) ───────────────

export const DEMO_SUGGESTIONS = ["Yes, I'd like to order a cheeseburger and fries, please."];

export const DEMO_VOCABULARY: VocabularyItem[] = [
  { word: 'order', translation: 'buy food' },
  { word: 'fries', translation: 'French fries' },
  { word: 'please', translation: 'iltimos' },
];

export const DEMO_TIP = 'Use "I\'d like to order" to make a polite request.';
