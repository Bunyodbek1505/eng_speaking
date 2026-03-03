export interface Tutor {
  id: number;
  name: string;
  avatar: string | null;
  initials: string;
  language: string;
  specialty: string;
  level: 'Native' | 'Advanced';
  rating: number;
  reviews: number;
  price: number;
  available: boolean;
  tags: string[];
}

export interface LessonHistoryItem {
  id: number;
  tutor: string;
  initials: string;
  topic: string;
  date: string;
  duration: string;
  note: string;
}
