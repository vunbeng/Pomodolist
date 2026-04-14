import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  parseISO,
} from 'date-fns';
import { useApp, Task } from '../context/AppContext';

const PRIORITY_COLORS = {
  high: '#E05C4B',
  medium: '#F5A623',
  low: '#52B788',
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const { tasks, addTask, toggleComplete } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(new Date());
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd });

  const getTasksForDay = (day: Date): Task[] =>
    tasks.filter(t => {
      try { return isSameDay(parseISO(t.dueDate), day); } catch { return false; }
    });

  const selectedDayTasks = selectedDay ? getTasksForDay(selectedDay) : [];

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || !selectedDay) return;
    addTask({
      title: quickTitle.trim(),
      description: '',
      priority: 'medium',
      dueDate: format(selectedDay, 'yyyy-MM-dd'),
      pomodorosEstimated: 2,
      category: 'Study',
      completed: false,
    });
    setQuickTitle('');
    setShowQuickAdd(false);
  };

  // Count tasks per day for mini progress dots
  const taskCountForDay = (day: Date) => getTasksForDay(day).length;

  return (
    <div className="min-h-full p-8" style={{ background: '#F5F1ED' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ color: '#2D2A3E' }}>Calendar</h1>
          <p className="text-sm mt-0.5" style={{ color: '#8A879E' }}>
            {tasks.filter(t => !t.completed).length} tasks scheduled
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-white"
            style={{ color: '#8A879E' }}
          >
            <ChevronLeft size={18} />
          </button>
          <span className="font-semibold px-2" style={{ color: '#2D2A3E', minWidth: 140, textAlign: 'center' }}>
            {format(currentDate, 'MMMM yyyy')}
          </span>
          <button
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-white"
            style={{ color: '#8A879E' }}
          >
            <ChevronRight size={18} />
          </button>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-4 py-1.5 rounded-xl text-sm transition-all"
            style={{ background: '#E8E4F0', color: '#8A879E' }}
          >
            Today
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar grid */}
        <div className="xl:col-span-2 rounded-3xl overflow-hidden" style={{ background: 'white' }}>
          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b" style={{ borderColor: '#F0EDF8' }}>
            {WEEKDAYS.map(day => (
              <div
                key={day}
                className="py-3 text-center text-xs font-semibold uppercase tracking-wider"
                style={{ color: '#8A879E' }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7">
            {calDays.map((day, idx) => {
              const dayTasks = getTasksForDay(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isSelected = selectedDay && isSameDay(day, selectedDay);
              const isTodayDay = isToday(day);
              const completedCount = dayTasks.filter(t => t.completed).length;

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDay(day)}
                  className="min-h-[88px] p-2 cursor-pointer transition-all relative"
                  style={{
                    borderRight: (idx + 1) % 7 !== 0 ? '1px solid #F0EDF8' : 'none',
                    borderBottom: idx < calDays.length - 7 ? '1px solid #F0EDF8' : 'none',
                    background: isSelected ? '#E05C4B08' : 'transparent',
                  }}
                >
                  {/* Day number */}
                  <div className="flex items-center justify-between mb-1">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-sm transition-all"
                      style={{
                        background: isTodayDay ? '#E05C4B' : isSelected ? '#E05C4B15' : 'transparent',
                        color: isTodayDay ? 'white' : isCurrentMonth ? '#2D2A3E' : '#C0BDCF',
                        fontWeight: isTodayDay || isSelected ? '700' : '400',
                      }}
                    >
                      {format(day, 'd')}
                    </div>
                    {dayTasks.length > 0 && completedCount > 0 && (
                      <div className="text-xs" style={{ color: '#52B788' }}>
                        ✓{completedCount}
                      </div>
                    )}
                  </div>

                  {/* Task chips */}
                  <div className="flex flex-col gap-0.5">
                    {dayTasks.slice(0, 3).map(task => (
                      <div
                        key={task.id}
                        className="rounded px-1.5 py-0.5 text-xs truncate"
                        style={{
                          background: `${PRIORITY_COLORS[task.priority]}18`,
                          color: task.completed ? '#8A879E' : PRIORITY_COLORS[task.priority],
                          textDecoration: task.completed ? 'line-through' : 'none',
                          fontSize: '0.65rem',
                        }}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-xs" style={{ color: '#8A879E', fontSize: '0.65rem' }}>
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Day panel */}
        <div className="flex flex-col gap-4">
          {/* Selected day header */}
          <div className="rounded-3xl p-5" style={{ background: 'white' }}>
            <div className="flex items-center justify-between mb-1">
              <div>
                <h2 style={{ color: '#2D2A3E' }}>
                  {selectedDay ? format(selectedDay, 'EEEE') : 'Select a day'}
                </h2>
                <p className="text-sm" style={{ color: '#8A879E' }}>
                  {selectedDay ? format(selectedDay, 'MMMM d, yyyy') : ''}
                </p>
              </div>
              {selectedDay && (
                <button
                  onClick={() => setShowQuickAdd(true)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:opacity-90"
                  style={{ background: '#E05C4B', color: 'white' }}
                >
                  <Plus size={16} />
                </button>
              )}
            </div>

            {/* Quick add form */}
            {showQuickAdd && (
              <form onSubmit={handleQuickAdd} className="mt-3 flex gap-2">
                <input
                  autoFocus
                  value={quickTitle}
                  onChange={e => setQuickTitle(e.target.value)}
                  placeholder="Task title..."
                  className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
                  style={{ background: '#F5F1ED', color: '#2D2A3E', border: '1.5px solid #E8E4F0' }}
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl text-sm font-medium"
                  style={{ background: '#E05C4B', color: 'white' }}
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(false)}
                  className="px-3 py-2 rounded-xl text-sm"
                  style={{ background: '#F0EDF8', color: '#8A879E' }}
                >
                  ✕
                </button>
              </form>
            )}
          </div>

          {/* Task list for selected day */}
          <div className="rounded-3xl overflow-hidden" style={{ background: 'white' }}>
            <div className="px-5 py-4 border-b" style={{ borderColor: '#F0EDF8' }}>
              <span className="text-sm font-semibold" style={{ color: '#2D2A3E' }}>
                {selectedDayTasks.length > 0
                  ? `${selectedDayTasks.length} task${selectedDayTasks.length > 1 ? 's' : ''}`
                  : 'No tasks'}
              </span>
            </div>

            {selectedDayTasks.length === 0 ? (
              <div className="py-8 text-center">
                <div className="text-3xl mb-2">📋</div>
                <p className="text-sm" style={{ color: '#8A879E' }}>
                  {selectedDay ? 'No tasks for this day' : 'Select a day to view tasks'}
                </p>
              </div>
            ) : (
              <div>
                {selectedDayTasks.map((task, i) => (
                  <div
                    key={task.id}
                    className="px-5 py-3.5 flex items-start gap-3"
                    style={{ borderBottom: i < selectedDayTasks.length - 1 ? '1px solid #F0EDF8' : 'none' }}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0"
                      style={{ background: PRIORITY_COLORS[task.priority] }}
                    />
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-sm font-medium truncate"
                        style={{
                          color: task.completed ? '#8A879E' : '#2D2A3E',
                          textDecoration: task.completed ? 'line-through' : 'none',
                        }}
                      >
                        {task.title}
                      </div>
                      <div className="text-xs mt-0.5 flex items-center gap-2" style={{ color: '#8A879E' }}>
                        <span className="px-1.5 py-0.5 rounded" style={{ background: '#F0EDF8' }}>{task.category}</span>
                        <span>🍅 {task.pomodorosCompleted}/{task.pomodorosEstimated}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleComplete(task.id)}
                      className="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                      style={{
                        borderColor: task.completed ? '#52B788' : '#D8D5E8',
                        background: task.completed ? '#52B788' : 'transparent',
                        color: 'white',
                      }}
                    >
                      {task.completed && <span style={{ fontSize: 10 }}>✓</span>}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Monthly summary */}
          <div className="rounded-3xl p-5" style={{ background: 'white' }}>
            <p className="text-sm font-semibold mb-3" style={{ color: '#2D2A3E' }}>
              {format(currentDate, 'MMMM')} overview
            </p>
            <div className="flex flex-col gap-2">
              {[
                { label: 'Tasks this month', value: tasks.filter(t => {
                  try { return isSameMonth(parseISO(t.dueDate), currentDate); } catch { return false; }
                }).length, color: '#4A8EE8' },
                { label: 'Completed', value: tasks.filter(t => {
                  try { return t.completed && isSameMonth(parseISO(t.dueDate), currentDate); } catch { return false; }
                }).length, color: '#52B788' },
                { label: 'Overdue', value: tasks.filter(t => {
                  const today = new Date().toISOString().split('T')[0];
                  return !t.completed && t.dueDate < today;
                }).length, color: '#E05C4B' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: '#8A879E' }}>{label}</span>
                  <span className="font-semibold text-sm" style={{ color }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
