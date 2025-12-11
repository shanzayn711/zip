import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { QuoteWidget } from './components/QuoteWidget';
import { User, Task, MoodEntry, Habit, MoodType, AIHistoryItem } from './types';
import { storageService } from './services/storageService';
import { getWellnessAdvice } from './services/geminiService';

// --- Sub-components defined here for simplicity in file structure, 
// normally would be in components/ folder ---
// (TaskCard, HabitCard, MoodCard are kept largely as you provided)

const TaskCard = ({ tasks, onAdd, onToggle }: { tasks: Task[], onAdd: (t: string) => void, onToggle: (id: string, s: boolean) => void }) => {
  const [input, setInput] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onAdd(input);
      setInput('');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
      <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
        <span className="bg-blue-100 text-blue-600 p-1.5 rounded-lg mr-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
        </span>
        Tasks
      </h2>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="New task..."
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
        />
        <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">Add</button>
      </form>
      <div className="flex-1 overflow-y-auto space-y-2 max-h-[300px]">
        {tasks.length === 0 && <p className="text-slate-400 text-sm text-center py-4">No tasks yet.</p>}
        {tasks.map(task => (
          <div key={task.id} className="flex items-start gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors group">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={(e) => onToggle(task.id, e.target.checked)}
              className="mt-1 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
            />
            <span className={`text-sm ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
              {task.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const HabitCard = ({ habits, onAdd, onIncrement }: { habits: Habit[], onAdd: (t: string) => void, onIncrement: (id: string) => void }) => {
  const [input, setInput] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onAdd(input);
      setInput('');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
      <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
        <span className="bg-green-100 text-green-600 p-1.5 rounded-lg mr-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </span>
        Habits
      </h2>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="New habit..."
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
        />
        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">Add</button>
      </form>
      <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px]">
        {habits.length === 0 && <p className="text-slate-400 text-sm text-center py-4">No habits tracked.</p>}
        {habits.map(habit => (
          <div key={habit.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div>
              <p className="font-medium text-slate-800">{habit.text}</p>
              <p className="text-xs text-slate-500">Streak: {habit.streak} days</p>
            </div>
            <button
              onClick={() => onIncrement(habit.id)}
              className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors"
              title="Mark done today"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const MoodCard = ({ moods, onAdd }: { moods: MoodEntry[], onAdd: (m: MoodType) => void }) => {
  const [selected, setSelected] = useState<MoodType | ''>('');

  const handleAdd = () => {
    if (selected) {
      onAdd(selected);
      setSelected('');
    }
  };

  const getMoodEmoji = (m: string) => {
    switch (m) {
      case MoodType.Happy: return '😊';
      case MoodType.Calm: return '😌';
      case MoodType.Stressed: return '😫';
      case MoodType.Tired: return '😴';
      case MoodType.Motivated: return '🚀';
      default: return '😐';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
      <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
        <span className="bg-pink-100 text-pink-600 p-1.5 rounded-lg mr-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </span>
        Mood
      </h2>
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 mb-1">How are you today?</label>
        <div className="flex gap-2">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value as MoodType)}
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-pink-500 outline-none"
          >
            <option value="">Select mood...</option>
            {Object.values(MoodType).map(m => (
              <option key={m} value={m}>{getMoodEmoji(m)} {m}</option>
            ))}
          </select>
          <button
            onClick={handleAdd}
            disabled={!selected}
            className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Log
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 max-h-[300px]">
        {moods.length === 0 && <p className="text-slate-400 text-sm text-center py-4">No moods logged.</p>}
        {moods.slice(0, 5).map(entry => (
          <div key={entry.id} className="flex items-center justify-between text-sm p-2 hover:bg-slate-50 rounded-md">
            <span className="flex items-center gap-2 font-medium text-slate-700">
              <span>{getMoodEmoji(entry.mood)}</span> {entry.mood}
            </span>
            <span className="text-slate-400 text-xs">
              {new Date(entry.createdAt).toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<'dashboard' | 'ai-guidance' | 'history'>('dashboard');
  const [isLoading, setIsLoading] = useState(true);

  // Data State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [history, setHistory] = useState<AIHistoryItem[]>([]);

  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');   // plain text part
  const [aiHtml, setAiHtml] = useState('');           // HTML fragment part
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Initialize
  useEffect(() => {
    const u = storageService.getCurrentUser();
    if (u) {
      setUser(u);
      refreshData(u.id);
    }
    setIsLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshData = (userId: string) => {
    setTasks(storageService.getTasks(userId) || []);
    setMoods(storageService.getMoods(userId) || []);
    setHabits(storageService.getHabits(userId) || []);
    setHistory(storageService.getHistory(userId) || []);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = (e.target as any).email.value;
    // optional: password field exists but not used by storageService in demo
    const u = await storageService.login(email);
    setUser(u);
    refreshData(u.id);
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
    setActivePage('dashboard');
  };

  // Actions
  const addTask = (text: string) => {
    if (!user) return;
    storageService.addTask(user.id, text);
    refreshData(user.id);
  };

  const toggleTask = (id: string, completed: boolean) => {
    storageService.toggleTask(id, completed);
    if (user) refreshData(user.id);
  };

  const addMood = (mood: MoodType) => {
    if (!user) return;
    storageService.addMood(user.id, mood);
    refreshData(user.id);
  };

  const addHabit = (text: string) => {
    if (!user) return;
    storageService.addHabit(user.id, text);
    refreshData(user.id);
  };

  const incrementHabit = (id: string) => {
    storageService.incrementHabit(id);
    if (user) refreshData(user.id);
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !aiPrompt.trim()) return;

    setIsAiThinking(true);
    setAiResponse('');
    setAiHtml('');

    // Construct context from recent dashboard data
    const recentMood = moods.length > 0 ? moods[0].mood : "unknown";
    const pendingTasks = tasks.filter(t => !t.completed).length;
    const context = `Current Mood: ${recentMood}. Pending Tasks: ${pendingTasks}.`;

    try {
      const responseText = await getWellnessAdvice(aiPrompt, context);

      // store the raw response in history as before
      storageService.addHistory(user.id, aiPrompt, responseText);

      // split returned text into plain and HTML parts (looks for first '<' char)
      const firstHtmlIndex = responseText.indexOf('<');
      if (firstHtmlIndex !== -1) {
        const plain = responseText.slice(0, firstHtmlIndex).trim();
        const html = responseText.slice(firstHtmlIndex).trim();
        setAiResponse(plain);
        setAiHtml(html);
      } else {
        setAiResponse(responseText);
        setAiHtml('');
      }

      refreshData(user.id);
    } catch (err) {
      console.error('AI request failed', err);
      setAiResponse('Sorry — something went wrong while getting advice. Try again later.');
      setAiHtml('');
    } finally {
      setIsAiThinking(false);
    }
  };

  const formatDateTime = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    return `${d.toLocaleDateString()} • ${d.toLocaleTimeString()}`;
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center text-slate-500">Loading...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-indigo-700 mb-2">LifeDash AI</h1>
            <p className="text-slate-500">Your intelligent digital wellness companion.</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input name="email" type="email" required className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input name="password" type="password" required className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="••••••••" />
            </div>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-transform active:scale-[0.98]">
              Sign In
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">
            For demo purposes, any email/password works. Data is saved locally.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navigation user={user} activePage={activePage} onNavigate={(p) => setActivePage(p as any)} onLogout={handleLogout} />
      
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 overflow-y-auto">
        {activePage === 'dashboard' && (
          <>
            <QuoteWidget />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              <TaskCard tasks={tasks} onAdd={addTask} onToggle={toggleTask} />
              <HabitCard habits={habits} onAdd={addHabit} onIncrement={incrementHabit} />
              <MoodCard moods={moods} onAdd={addMood} />
            </div>
          </>
        )}

        {activePage === 'ai-guidance' && (
          <div>
            {/* small CSS for a thin rounded scrollbar wrapper */}
            <style>{`
              .scrollable-custom {
                scrollbar-width: thin;
                scrollbar-color: rgba(0,0,0,0.12) transparent;
              }
              .scrollable-custom::-webkit-scrollbar {
                width: 8px;
                height: 8px;
              }
              .scrollable-custom::-webkit-scrollbar-track {
                background: transparent;
              }
              .scrollable-custom::-webkit-scrollbar-thumb {
                background: rgba(0,0,0,0.12);
                border-radius: 999px;
                border: 2px solid rgba(255,255,255,0.5);
              }
            `}</style>

            {/* AI input form (existing UI kept) */}
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="bg-purple-100 text-purple-600 p-2 rounded-xl">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                </span>
                AI Wellness Guidance
              </h2>
              
              <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="p-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                  <p className="opacity-90">How are you feeling right now? Ask for advice, planning help, or just vent.</p>
                </div>
                
                <div className="p-6">
                   <form onSubmit={handleAiSubmit} className="space-y-4">
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="E.g., 'I feel overwhelmed with work today' or 'Help me plan a relaxing evening'"
                      className="w-full h-32 p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none resize-none text-slate-700 placeholder:text-slate-400"
                    ></textarea>
                    <div className="flex justify-end">
                      <button 
                        type="submit" 
                        disabled={isAiThinking || !aiPrompt.trim()}
                        className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2"
                      >
                        {isAiThinking ? (
                          <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Thinking...
                          </>
                        ) : (
                          'Get Advice'
                        )}
                      </button>
                    </div>
                   </form>
                </div>
              </div>
            </div>

            {/* AI response area */}
            <div className="mt-6 max-w-2xl mx-auto">
              <div className="text-sm text-slate-500 uppercase mb-2">Gemini says:</div>
              <div className="bg-white rounded-lg p-4 border border-slate-100">
                {aiResponse && <div className="text-slate-800 whitespace-pre-wrap">{aiResponse}</div>}

                {/* Render HTML fragment returned by the service */}
                {aiHtml && (
                  <div
                    className="mt-4 scrollable-custom max-h-52 overflow-auto"
                    dangerouslySetInnerHTML={{ __html: aiHtml }}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {activePage === 'history' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Interaction History</h2>
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-slate-500 text-center py-10 bg-white rounded-xl border border-slate-200 shadow-sm">No history found.</p>
              ) : (
                history.map(item => (
                  <div key={item.id} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded-md">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800 mb-2">"{item.prompt}"</p>
                    <div className="text-slate-600 text-sm leading-relaxed border-l-4 border-indigo-200 pl-3">
                      {item.response}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
