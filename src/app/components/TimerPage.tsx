import { useState } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain, ChevronDown, X } from 'lucide-react';
import { useApp, TIMER_DURATIONS, TimerMode } from '../context/AppContext';

const RADIUS = 100;
const CX = 130;
const CY = 130;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const MODE_CONFIG = {
  pomodoro: {
    label: 'Pomodoro',
    color: '#E05C4B',
    bg: 'rgba(224,92,75,0.08)',
    icon: Brain,
    tip: 'Focus for 25 minutes',
  },
  shortBreak: {
    label: 'Short Break',
    color: '#52B788',
    bg: 'rgba(82,183,136,0.08)',
    icon: Coffee,
    tip: 'Take a 5-minute breather',
  },
  longBreak: {
    label: 'Long Break',
    color: '#4A8EE8',
    bg: 'rgba(74,142,232,0.08)',
    icon: Coffee,
    tip: 'Enjoy a 15-minute rest',
  },
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function TimerPage() {
  const {
    mode, setMode, timeLeft, isRunning,
    sessionCount, activeTaskId, setActiveTaskId,
    startTimer, pauseTimer, resetTimer,
    tasks,
  } = useApp();

  const [showTaskPicker, setShowTaskPicker] = useState(false);

  const cfg = MODE_CONFIG[mode];
  const totalTime = TIMER_DURATIONS[mode];
  const progress = totalTime > 0 ? timeLeft / totalTime : 1;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const cyclePos = sessionCount % 4;

  const activePomodoroTask = tasks.find(t => t.id === activeTaskId);
  const pendingTasks = tasks.filter(t => !t.completed);

  const handleModeClick = (m: TimerMode) => {
    if (!isRunning) setMode(m);
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-8" style={{ background: '#F5F1ED' }}>
      {/* Header */}
      <div className="w-full max-w-xl mb-8">
        <h1 className="text-center" style={{ color: '#2D2A3E', fontSize: '1.6rem' }}>Focus Timer</h1>
        <p className="text-center text-sm mt-1" style={{ color: '#8A879E' }}>{cfg.tip}</p>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-2 mb-8 p-1 rounded-2xl" style={{ background: '#E8E4F0' }}>
        {(['pomodoro', 'shortBreak', 'longBreak'] as TimerMode[]).map(m => {
          const c = MODE_CONFIG[m];
          const active = mode === m;
          return (
            <button
              key={m}
              onClick={() => handleModeClick(m)}
              className="px-4 py-2 rounded-xl text-sm transition-all duration-200"
              style={{
                background: active ? c.color : 'transparent',
                color: active ? 'white' : '#8A879E',
                fontWeight: active ? '600' : '400',
                opacity: isRunning && !active ? 0.5 : 1,
                cursor: isRunning && !active ? 'not-allowed' : 'pointer',
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Timer Circle */}
      <div className="relative mb-8" style={{ filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.1))' }}>
        <svg width="260" height="260" viewBox="0 0 260 260">
          {/* Background track */}
          <circle
            cx={CX} cy={CY} r={RADIUS}
            fill="none"
            stroke="#E8E4F0"
            strokeWidth="14"
          />
          {/* Progress arc */}
          <circle
            cx={CX} cy={CY} r={RADIUS}
            fill="none"
            stroke={cfg.color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${CX} ${CY})`}
            style={{ transition: isRunning ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.3s ease' }}
          />
          {/* Inner circle */}
          <circle cx={CX} cy={CY} r="84" fill="white" />
        </svg>

        {/* Time display centered */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className="font-bold tabular-nums"
            style={{ fontSize: '3rem', color: '#2D2A3E', lineHeight: 1, letterSpacing: '-0.02em' }}
          >
            {formatTime(timeLeft)}
          </div>
          <div className="text-xs mt-1 font-medium" style={{ color: cfg.color }}>
            {mode === 'pomodoro' ? 'Focus' : 'Break'}
          </div>
        </div>
      </div>

      {/* Session dots */}
      <div className="flex gap-3 mb-8 items-center">
        <span className="text-xs mr-1" style={{ color: '#8A879E' }}>Cycle</span>
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className="w-3 h-3 rounded-full transition-all duration-300"
            style={{
              background: i < cyclePos ? '#E05C4B' : '#E8E4F0',
              transform: i < cyclePos ? 'scale(1)' : 'scale(0.85)',
            }}
          />
        ))}
        <span className="text-xs ml-1" style={{ color: '#8A879E' }}>{sessionCount} total</span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mb-10">
        <button
          onClick={resetTimer}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105"
          style={{ background: '#E8E4F0', color: '#8A879E' }}
          title="Reset"
        >
          <RotateCcw size={18} />
        </button>

        <button
          onClick={isRunning ? pauseTimer : startTimer}
          className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95"
          style={{
            background: cfg.color,
            color: 'white',
            boxShadow: `0 4px 20px ${cfg.color}55`,
          }}
        >
          {isRunning ? <Pause size={26} /> : <Play size={26} style={{ marginLeft: 3 }} />}
        </button>

        <button
          onClick={() => {
            pauseTimer();
            const nextMode: TimerMode = mode === 'pomodoro'
              ? ((sessionCount + 1) % 4 === 0 ? 'longBreak' : 'shortBreak')
              : 'pomodoro';
            setMode(nextMode);
          }}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105"
          style={{ background: '#E8E4F0', color: '#8A879E' }}
          title="Skip"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* Active task */}
      <div className="w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-widest mb-2 text-center" style={{ color: '#8A879E' }}>
          Working on
        </p>
        {activePomodoroTask ? (
          <div
            className="rounded-2xl p-4 flex items-center gap-3"
            style={{ background: 'white', border: `1px solid ${cfg.color}33` }}
          >
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate" style={{ color: '#2D2A3E' }}>{activePomodoroTask.title}</div>
              <div className="text-xs mt-0.5" style={{ color: '#8A879E' }}>
                🍅 {activePomodoroTask.pomodorosCompleted}/{activePomodoroTask.pomodorosEstimated} pomodoros
              </div>
            </div>
            <button
              onClick={() => setShowTaskPicker(true)}
              className="text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ background: `${cfg.color}15`, color: cfg.color }}
            >
              Change
            </button>
            <button onClick={() => setActiveTaskId(null)} style={{ color: '#C0BDCF' }}>
              <X size={15} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowTaskPicker(true)}
            className="w-full rounded-2xl p-4 flex items-center justify-center gap-2 border-2 border-dashed transition-colors hover:border-opacity-100"
            style={{ borderColor: '#D8D5E8', color: '#8A879E', background: 'transparent' }}
          >
            <ChevronDown size={16} />
            <span className="text-sm">Select a task to focus on</span>
          </button>
        )}
      </div>

      {/* Task picker modal */}
      {showTaskPicker && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(29,26,46,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowTaskPicker(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl overflow-hidden"
            style={{ background: 'white' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="p-5 border-b" style={{ borderColor: '#F0EDF8' }}>
              <h3 style={{ color: '#2D2A3E' }}>Select Task</h3>
              <p className="text-sm mt-0.5" style={{ color: '#8A879E' }}>Pick a task to link to this session</p>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: '60vh' }}>
              <button
                onClick={() => { setActiveTaskId(null); setShowTaskPicker(false); }}
                className="w-full text-left px-5 py-3 text-sm transition-colors hover:bg-gray-50"
                style={{ color: '#8A879E', borderBottom: '1px solid #F0EDF8' }}
              >
                None — free focus
              </button>
              {pendingTasks.map(task => (
                <button
                  key={task.id}
                  onClick={() => { setActiveTaskId(task.id); setShowTaskPicker(false); }}
                  className="w-full text-left px-5 py-3.5 transition-colors hover:bg-gray-50 flex items-center gap-3"
                  style={{ borderBottom: '1px solid #F0EDF8', background: activeTaskId === task.id ? '#E05C4B08' : undefined }}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{
                      background: task.priority === 'high' ? '#E05C4B'
                        : task.priority === 'medium' ? '#F5A623'
                        : '#52B788'
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: '#2D2A3E' }}>{task.title}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#8A879E' }}>
                      🍅 {task.pomodorosCompleted}/{task.pomodorosEstimated} · {task.category}
                    </div>
                  </div>
                  {activeTaskId === task.id && (
                    <div className="w-2 h-2 rounded-full" style={{ background: '#E05C4B' }} />
                  )}
                </button>
              ))}
              {pendingTasks.length === 0 && (
                <div className="py-8 text-center text-sm" style={{ color: '#8A879E' }}>
                  All tasks completed! 🎉
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
