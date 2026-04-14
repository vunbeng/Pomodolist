import { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Clock, Tag, ChevronDown, X, Edit3, Flame } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useApp, Task } from '../context/AppContext';

type FilterTab = 'all' | 'today' | 'active' | 'completed';

const PRIORITY_CONFIG = {
  high: { label: 'High', color: '#E05C4B', bg: '#E05C4B15' },
  medium: { label: 'Medium', color: '#F5A623', bg: '#F5A62315' },
  low: { label: 'Low', color: '#52B788', bg: '#52B78815' },
};

const CATEGORIES = ['Study', 'Work', 'Research', 'Personal', 'Health', 'Other'];

interface TaskFormData {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  pomodorosEstimated: number;
  category: string;
}

const emptyForm: TaskFormData = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: new Date().toISOString().split('T')[0],
  pomodorosEstimated: 2,
  category: 'Study',
};

export function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask, toggleComplete, setActiveTaskId } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskFormData>(emptyForm);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const filtered = tasks.filter(t => {
    if (filter === 'today') return t.dueDate === todayStr;
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const openAdd = () => {
    setEditingTask(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      pomodorosEstimated: task.pomodorosEstimated,
      category: task.category,
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editingTask) {
      updateTask(editingTask.id, form);
    } else {
      addTask(form);
    }
    setShowModal(false);
  };

  const totalDone = tasks.filter(t => t.completed).length;
  const totalPending = tasks.filter(t => !t.completed).length;

  const isOverdue = (task: Task) => !task.completed && task.dueDate < todayStr;
  const isDueToday = (task: Task) => task.dueDate === todayStr;

  return (
    <div className="min-h-full p-8" style={{ background: '#F5F1ED' }}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 style={{ color: '#2D2A3E' }}>My Tasks</h1>
          <p className="text-sm mt-0.5" style={{ color: '#8A879E' }}>
            {totalPending} pending · {totalDone} completed
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90 active:scale-95"
          style={{ background: '#E05C4B', color: 'white', boxShadow: '0 4px 14px rgba(224,92,75,0.35)' }}
        >
          <Plus size={16} />
          Add Task
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Tasks', value: tasks.length, color: '#4A8EE8' },
          { label: 'In Progress', value: totalPending, color: '#F5A623' },
          { label: 'Completed', value: totalDone, color: '#52B788' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-2xl p-4" style={{ background: 'white' }}>
            <div className="font-bold mb-0.5" style={{ color, fontSize: '1.6rem' }}>{value}</div>
            <div className="text-xs" style={{ color: '#8A879E' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 p-1 rounded-2xl w-fit" style={{ background: '#E8E4F0' }}>
        {(['all', 'today', 'active', 'completed'] as FilterTab[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-4 py-1.5 rounded-xl text-sm capitalize transition-all duration-150"
            style={{
              background: filter === f ? 'white' : 'transparent',
              color: filter === f ? '#2D2A3E' : '#8A879E',
              fontWeight: filter === f ? '600' : '400',
              boxShadow: filter === f ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            {f}
            {f === 'today' && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs"
                style={{ background: '#E05C4B15', color: '#E05C4B' }}>
                {tasks.filter(t => t.dueDate === todayStr).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="py-16 text-center rounded-3xl" style={{ background: 'white' }}>
            <div className="text-4xl mb-3">🌿</div>
            <div className="font-medium" style={{ color: '#2D2A3E' }}>
              {filter === 'completed' ? 'Nothing completed yet' : 'All clear here!'}
            </div>
            <p className="text-sm mt-1" style={{ color: '#8A879E' }}>
              {filter === 'active' || filter === 'all' ? 'Add a task to get started' : 'Check another filter'}
            </p>
          </div>
        )}

        {filtered.map(task => {
          const priorityCfg = PRIORITY_CONFIG[task.priority];
          const overdue = isOverdue(task);
          const dueToday = isDueToday(task);
          const isExpanded = expandedId === task.id;

          return (
            <div
              key={task.id}
              className="rounded-2xl overflow-hidden transition-all duration-200"
              style={{
                background: 'white',
                border: overdue ? '1.5px solid #E05C4B33' : '1.5px solid transparent',
                opacity: task.completed ? 0.7 : 1,
              }}
            >
              <div className="p-4 flex items-start gap-3">
                {/* Checkbox */}
                <button
                  onClick={() => toggleComplete(task.id)}
                  className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
                  style={{ color: task.completed ? '#52B788' : '#C0BDCF' }}
                >
                  {task.completed
                    ? <CheckCircle2 size={22} />
                    : <Circle size={22} />
                  }
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="font-medium"
                      style={{
                        color: task.completed ? '#8A879E' : '#2D2A3E',
                        textDecoration: task.completed ? 'line-through' : 'none',
                      }}
                    >
                      {task.title}
                    </span>
                    {overdue && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#E05C4B15', color: '#E05C4B' }}>
                        Overdue
                      </span>
                    )}
                    {dueToday && !overdue && !task.completed && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#F5A62315', color: '#F5A623' }}>
                        Today
                      </span>
                    )}
                  </div>

                  {/* Meta row */}
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: priorityCfg.bg, color: priorityCfg.color }}
                    >
                      {priorityCfg.label}
                    </span>
                    <span className="text-xs flex items-center gap-1" style={{ color: '#8A879E' }}>
                      <Clock size={11} />
                      {task.dueDate}
                    </span>
                    <span className="text-xs flex items-center gap-1" style={{ color: '#8A879E' }}>
                      <Tag size={11} />
                      {task.category}
                    </span>
                    <span className="text-xs flex items-center gap-1" style={{ color: '#8A879E' }}>
                      🍅 {task.pomodorosCompleted}/{task.pomodorosEstimated}
                    </span>
                  </div>

                  {/* Expanded description */}
                  {isExpanded && task.description && (
                    <p className="mt-2 text-sm" style={{ color: '#8A879E' }}>{task.description}</p>
                  )}

                  {/* Pomodoro progress bar */}
                  <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: '#F0EDF8' }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${task.pomodorosEstimated > 0 ? (task.pomodorosCompleted / task.pomodorosEstimated) * 100 : 0}%`,
                        background: task.completed ? '#52B788' : '#E05C4B',
                      }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!task.completed && (
                    <button
                      onClick={() => { setActiveTaskId(task.id); navigate('/'); }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-50"
                      style={{ color: '#E05C4B' }}
                      title="Focus on this task"
                    >
                      <Flame size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => openEdit(task)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-50"
                    style={{ color: '#8A879E' }}
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-red-50"
                    style={{ color: '#C0BDCF' }}
                  >
                    <Trash2 size={15} />
                  </button>
                  {task.description && (
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : task.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-gray-50"
                      style={{ color: '#8A879E', transform: isExpanded ? 'rotate(180deg)' : 'none' }}
                    >
                      <ChevronDown size={15} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(29,26,46,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl overflow-hidden"
            style={{ background: 'white' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid #F0EDF8' }}>
              <div>
                <h3 style={{ color: '#2D2A3E' }}>{editingTask ? 'Edit Task' : 'New Task'}</h3>
                <p className="text-xs mt-0.5" style={{ color: '#8A879E' }}>
                  {editingTask ? 'Update task details' : 'Add a task to your list'}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
                style={{ color: '#8A879E' }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
              {/* Title */}
              <div>
                <label className="block text-sm mb-1.5" style={{ color: '#2D2A3E' }}>Task title *</label>
                <input
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="What do you need to do?"
                  required
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: '#F5F1ED', color: '#2D2A3E', border: '1.5px solid #E8E4F0' }}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm mb-1.5" style={{ color: '#2D2A3E' }}>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Optional details..."
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none"
                  style={{ background: '#F5F1ED', color: '#2D2A3E', border: '1.5px solid #E8E4F0' }}
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm mb-1.5" style={{ color: '#2D2A3E' }}>Priority</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map(p => {
                    const c = PRIORITY_CONFIG[p];
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, priority: p }))}
                        className="flex-1 py-2 rounded-xl text-sm capitalize transition-all"
                        style={{
                          background: form.priority === p ? c.color : c.bg,
                          color: form.priority === p ? 'white' : c.color,
                          fontWeight: form.priority === p ? '600' : '400',
                        }}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Due date + Pomodoros row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: '#2D2A3E' }}>Due date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: '#F5F1ED', color: '#2D2A3E', border: '1.5px solid #E8E4F0' }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: '#2D2A3E' }}>🍅 Pomodoros</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={form.pomodorosEstimated}
                    onChange={e => setForm(f => ({ ...f, pomodorosEstimated: parseInt(e.target.value) || 1 }))}
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: '#F5F1ED', color: '#2D2A3E', border: '1.5px solid #E8E4F0' }}
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm mb-1.5" style={{ color: '#2D2A3E' }}>Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, category: cat }))}
                      className="px-3 py-1.5 rounded-xl text-xs transition-all"
                      style={{
                        background: form.category === cat ? '#E05C4B' : '#F0EDF8',
                        color: form.category === cat ? 'white' : '#8A879E',
                        fontWeight: form.category === cat ? '600' : '400',
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-3 rounded-xl font-medium text-sm transition-all hover:opacity-90 active:scale-95 mt-1"
                style={{ background: '#E05C4B', color: 'white', boxShadow: '0 4px 14px rgba(224,92,75,0.35)' }}
              >
                {editingTask ? 'Save Changes' : 'Add Task'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}