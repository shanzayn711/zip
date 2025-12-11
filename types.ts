export enum MoodType {
  Happy = 'Happy',
  Calm = 'Calm',
  Stressed = 'Stressed',
  Tired = 'Tired',
  Motivated = 'Motivated'
}

export interface Task {
  id: string;
  userId: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface MoodEntry {
  id: string;
  userId: string;
  mood: MoodType;
  note?: string;
  createdAt: number;
}

export interface Habit {
  id: string;
  userId: string;
  text: string;
  streak: number;
  lastCompletedAt?: number;
  createdAt: number;
}

export interface AIHistoryItem {
  id: string;
  userId: string;
  prompt: string;
  response: string;
  createdAt: number;
}

export interface User {
  id: string;
  email: string;
}

export interface QuoteData {
  q: string; // quote text
  a: string; // author
}
