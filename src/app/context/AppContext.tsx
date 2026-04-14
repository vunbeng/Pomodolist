import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  dueDate: string; // YYYY-MM-DD
  createdAt: string;
  pomodorosEstimated: number;
  pomodorosCompleted: number;
  category: string;
}

export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';

export const TIMER_DURATIONS: Record<TimerMode, number> = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

interface AppContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'pomodorosCompleted'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  mode: TimerMode;
  setMode: (mode: TimerMode) => void;
  timeLeft: number;
  isRunning: boolean;
  sessionCount: number;
  activeTaskId: string | null;
  setActiveTaskId: (id: string | null) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = 'pomodolist-tasks';

const todayStr = new Date().toISOString().split('T')[0];
const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const dayAfterStr = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
const nextWeekStr = new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0];

const DEFAULT_TASKS: Task[] = [
  {
    id: '1',
    title: 'Study for CSCI final exam',
    description: 'Review chapters 5–10 and complete practice problems',
    priority: 'high',
    completed: false,
    dueDate: dayAfterStr,
    createdAt: new Date().toISOString(),
    pomodorosEstimated: 4,
    pomodorosCompleted: 1,
    category: 'Study',
  },
  {
    id: '2',
    title: 'Complete project proposal',
    description: 'Write the Pomodolist proposal with mockups and summary',
    priority: 'high',
    completed: true,
    dueDate: todayStr,
    createdAt: new Date().toISOString(),
    pomodorosEstimated: 2,
    pomodorosCompleted: 2,
    category: 'Work',
  },
  {
    id: '3',
    title: 'Read research papers',
    description: 'Read 3 papers on attention spans and productivity',
    priority: 'medium',
    completed: false,
    dueDate: tomorrowStr,
    createdAt: new Date().toISOString(),
    pomodorosEstimated: 3,
    pomodorosCompleted: 0,
    category: 'Research',
  },
  {
    id: '4',
    title: 'Morning workout',
    description: '30 min cardio + stretching session',
    priority: 'low',
    completed: false,
    dueDate: todayStr,
    createdAt: new Date().toISOString(),
    pomodorosEstimated: 1,
    pomodorosCompleted: 0,
    category: 'Personal',
  },
  {
    id: '5',
    title: 'Submit assignment draft',
    description: 'Upload first draft to the course portal',
    priority: 'medium',
    completed: false,
    dueDate: nextWeekStr,
    createdAt: new Date().toISOString(),
    pomodorosEstimated: 2,
    pomodorosCompleted: 0,
    category: 'Study',
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  // ── Tasks ────────────────────────────────────────────────
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return DEFAULT_TASKS;
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch {}
  }, [tasks]);

  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'pomodorosCompleted'>): Task => {
    const newTask: Task = { ...task, id: crypto.randomUUID(), createdAt: new Date().toISOString(), pomodorosCompleted: 0 };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, []);

  // ── Timer ────────────────────────────────────────────────
  const [mode, setModeState] = useState<TimerMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATIONS.pomodoro);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [activeTaskId, setActiveTaskIdState] = useState<string | null>(null);

  const modeRef = useRef<TimerMode>('pomodoro');
  const sessionCountRef = useRef(0);
  const activeTaskIdRef = useRef<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isRunningRef = useRef(false);

  const setActiveTaskId = useCallback((id: string | null) => {
    activeTaskIdRef.current = id;
    setActiveTaskIdState(id);
  }, []);

  const stopInterval = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    isRunningRef.current = false;
    setIsRunning(false);
  }, []);

  const completeSession = useCallback(() => {
    stopInterval();
    const currentMode = modeRef.current;
    if (currentMode === 'pomodoro') {
      const newCount = sessionCountRef.current + 1;
      sessionCountRef.current = newCount;
      setSessionCount(newCount);
      if (activeTaskIdRef.current) {
        setTasks(prev => prev.map(t =>
          t.id === activeTaskIdRef.current ? { ...t, pomodorosCompleted: t.pomodorosCompleted + 1 } : t
        ));
      }
      const nextMode: TimerMode = newCount % 4 === 0 ? 'longBreak' : 'shortBreak';
      modeRef.current = nextMode;
      setModeState(nextMode);
      setTimeLeft(TIMER_DURATIONS[nextMode]);
    } else {
      modeRef.current = 'pomodoro';
      setModeState('pomodoro');
      setTimeLeft(TIMER_DURATIONS.pomodoro);
    }
  }, [stopInterval]);

  const startTimer = useCallback(() => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) return 0;
        const next = prev - 1;
        if (next <= 0) {
          setTimeout(() => completeSession(), 0);
          return 0;
        }
        return next;
      });
    }, 1000);
  }, [completeSession]);

  const pauseTimer = useCallback(() => stopInterval(), [stopInterval]);

  const resetTimer = useCallback(() => {
    stopInterval();
    setTimeLeft(TIMER_DURATIONS[modeRef.current]);
  }, [stopInterval]);

  const setMode = useCallback((newMode: TimerMode) => {
    stopInterval();
    modeRef.current = newMode;
    setModeState(newMode);
    setTimeLeft(TIMER_DURATIONS[newMode]);
  }, [stopInterval]);

  return (
    <AppContext.Provider value={{
      tasks, addTask, updateTask, deleteTask, toggleComplete,
      mode, setMode, timeLeft, isRunning, sessionCount,
      activeTaskId, setActiveTaskId,
      startTimer, pauseTimer, resetTimer,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
