import { NavLink, Outlet } from 'react-router';
import { Timer, CheckSquare, CalendarDays, Flame } from 'lucide-react';
import { AppProvider, useApp } from '../context/AppContext';

function SidebarContent() {
  const { sessionCount, tasks, isRunning, mode } = useApp();
  const completedToday = tasks.filter(t => {
    const today = new Date().toISOString().split('T')[0];
    return t.completed && t.dueDate === today;
  }).length;
  const pendingCount = tasks.filter(t => !t.completed).length;

  const modeColor = {
    pomodoro: '#E05C4B',
    shortBreak: '#52B788',
    longBreak: '#4A8EE8',
  }[mode];

  return (
    <aside className="w-56 flex-shrink-0 flex flex-col h-full" style={{ background: '#1a1625' }}>
      {/* Logo */}
      <div className="px-5 pt-7 pb-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: '#E05C4B' }}>
          🍅
        </div>
        <div>
          <div className="text-white font-semibold tracking-tight" style={{ fontSize: '1.05rem' }}>Pomodolist</div>
          <div className="text-xs" style={{ color: '#6b6785' }}>Stay focused.</div>
        </div>
      </div>

      {/* Timer status pill */}
      {isRunning && (
        <div className="mx-4 mb-3 px-3 py-1.5 rounded-lg flex items-center gap-2" style={{ background: `${modeColor}22`, border: `1px solid ${modeColor}44` }}>
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: modeColor }} />
          <span className="text-xs font-medium" style={{ color: modeColor }}>
            {mode === 'pomodoro' ? 'Focus session' : mode === 'shortBreak' ? 'Short break' : 'Long break'}
          </span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex flex-col gap-1 px-3 flex-1">
        <p className="px-3 py-2 text-xs uppercase tracking-widest font-semibold" style={{ color: '#4a4560' }}>Menu</p>
        {[
          { to: '/', icon: Timer, label: 'Timer', end: true },
          { to: '/tasks', icon: CheckSquare, label: 'Tasks', end: false },
          { to: '/calendar', icon: CalendarDays, label: 'Calendar', end: false },
        ].map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-sm ${
                isActive
                  ? 'font-medium'
                  : 'hover:bg-white/5'
              }`
            }
            style={({ isActive }) => isActive
              ? { background: '#E05C4B22', color: '#E05C4B', border: '1px solid #E05C4B33' }
              : { color: '#9995b0', border: '1px solid transparent' }
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Stats */}
      <div className="m-4 p-4 rounded-2xl" style={{ background: '#ffffff0a', border: '1px solid #ffffff0f' }}>
        <div className="flex items-center gap-2 mb-3">
          <Flame size={14} style={{ color: '#E05C4B' }} />
          <span className="text-xs font-semibold" style={{ color: '#9995b0' }}>Today's Progress</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center p-2 rounded-xl" style={{ background: '#E05C4B15' }}>
            <div className="font-bold" style={{ color: '#E05C4B', fontSize: '1.3rem' }}>{sessionCount}</div>
            <div className="text-xs" style={{ color: '#6b6785' }}>Pomodoros</div>
          </div>
          <div className="text-center p-2 rounded-xl" style={{ background: '#52B78815' }}>
            <div className="font-bold" style={{ color: '#52B788', fontSize: '1.3rem' }}>{completedToday}</div>
            <div className="text-xs" style={{ color: '#6b6785' }}>Done</div>
          </div>
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1" style={{ color: '#6b6785' }}>
            <span>Tasks pending</span>
            <span style={{ color: '#9995b0' }}>{pendingCount}</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#ffffff0f' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                background: 'linear-gradient(90deg, #E05C4B, #ff8a75)',
                width: tasks.length > 0 ? `${((tasks.length - pendingCount) / tasks.length) * 100}%` : '0%'
              }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

export function Layout() {
  return (
    <AppProvider>
      <div className="flex h-screen overflow-hidden" style={{ background: '#F5F1ED' }}>
        <SidebarContent />
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </AppProvider>
  );
}
