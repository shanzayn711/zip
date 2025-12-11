import { Task, MoodEntry, Habit, AIHistoryItem, User } from '../types';

// In a real production app, these methods would call Firebase Firestore.
// For this demo to work instantly without API keys, we use LocalStorage.

const STORAGE_KEYS = {
  TASKS: 'lifedash_tasks',
  MOODS: 'lifedash_moods',
  HABITS: 'lifedash_habits',
  AI_HISTORY: 'lifedash_ai_history',
  USER: 'lifedash_user'
};

const generateId = () => Math.random().toString(36).substr(2, 9);

export const storageService = {
  // --- Auth Simulation ---
  login: async (email: string): Promise<User> => {
    // Simulating auth delay
    await new Promise(resolve => setTimeout(resolve, 500));
    const user = { id: 'user_' + generateId(), email };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  getCurrentUser: (): User | null => {
    const u = localStorage.getItem(STORAGE_KEYS.USER);
    return u ? JSON.parse(u) : null;
  },

  // --- Tasks ---
  getTasks: (userId: string): Task[] => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    return all.filter((i: Task) => i.userId === userId);
  },

  addTask: (userId: string, text: string): Task => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const newTask: Task = {
      id: generateId(),
      userId,
      text,
      completed: false,
      createdAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify([...all, newTask]));
    return newTask;
  },

  toggleTask: (taskId: string, completed: boolean) => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const updated = all.map((t: Task) => t.id === taskId ? { ...t, completed } : t);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
  },

  // --- Moods ---
  getMoods: (userId: string): MoodEntry[] => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.MOODS) || '[]');
    return all.filter((i: MoodEntry) => i.userId === userId).sort((a: MoodEntry, b: MoodEntry) => b.createdAt - a.createdAt);
  },

  addMood: (userId: string, mood: any): MoodEntry => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.MOODS) || '[]');
    const newMood: MoodEntry = {
      id: generateId(),
      userId,
      mood,
      createdAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEYS.MOODS, JSON.stringify([...all, newMood]));
    return newMood;
  },

  // --- Habits ---
  getHabits: (userId: string): Habit[] => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS) || '[]');
    return all.filter((i: Habit) => i.userId === userId);
  },

  addHabit: (userId: string, text: string): Habit => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS) || '[]');
    const newHabit: Habit = {
      id: generateId(),
      userId,
      text,
      streak: 0,
      createdAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify([...all, newHabit]));
    return newHabit;
  },

  incrementHabit: (habitId: string) => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS) || '[]');
    const updated = all.map((h: Habit) => h.id === habitId ? { ...h, streak: h.streak + 1, lastCompletedAt: Date.now() } : h);
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(updated));
  },

  // --- AI History ---
  getHistory: (userId: string): AIHistoryItem[] => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.AI_HISTORY) || '[]');
    return all.filter((i: AIHistoryItem) => i.userId === userId).sort((a: AIHistoryItem, b: AIHistoryItem) => b.createdAt - a.createdAt);
  },

  addHistory: (userId: string, prompt: string, response: string): AIHistoryItem => {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.AI_HISTORY) || '[]');
    const newItem: AIHistoryItem = {
      id: generateId(),
      userId,
      prompt,
      response,
      createdAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEYS.AI_HISTORY, JSON.stringify([...all, newItem]));
    return newItem;
  }
};