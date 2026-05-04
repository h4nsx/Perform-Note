import { useState, useEffect } from 'react';
import { X, Flag, FolderKanban, Calendar, Trash2, CheckCircle2, Circle, Clock3 } from 'lucide-react';
import { Task } from '../types';
import { useAppContext } from '../context/AppContext';

interface Props {
  taskId: string | null;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: Task['status']; label: string; color: string }[] = [
  { value: 'todo', label: 'To Do', color: 'text-slate-400 bg-slate-800 border-slate-700' },
  { value: 'in-progress', label: 'In Progress', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  { value: 'done', label: 'Done', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
];

const PRIORITY_OPTIONS: { value: Task['priority']; label: string; color: string }[] = [
  { value: 'high', label: 'High', color: 'text-red-400 bg-red-400/10 border-red-400/20' },
  { value: 'medium', label: 'Medium', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  { value: 'low', label: 'Low', color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
];

export default function TaskDetailSlideOver({ taskId, onClose }: Props) {
  const { tasks, setTasks, projects, moveTask } = useAppContext();
  const task = tasks.find(t => t.id === taskId) ?? null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setConfirmDelete(false);
    }
  }, [taskId]);

  if (!taskId || !task) return null;

  const updateTask = (updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
  };

  const handleDelete = () => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    onClose();
  };

  const dueDateValue = task.dueDate
    ? new Date(task.dueDate).toISOString().slice(0, 10)
    : '';

  const project = projects.find(p => p.id === task.projectId);
  const statusObj = STATUS_OPTIONS.find(s => s.value === task.status)!;
  const priorityObj = PRIORITY_OPTIONS.find(p => p.value === task.priority)!;

  const prevStatus: Record<Task['status'], Task['status'] | null> = {
    'todo': null,
    'in-progress': 'todo',
    'done': 'in-progress',
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />

      {/* Slide-over panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md z-50 bg-[#1e293b] border-l border-slate-700/80 shadow-2xl flex flex-col animate-slide-in-right overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 shrink-0">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border ${statusObj.color}`}>
              {statusObj.label}
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border flex items-center gap-1 ${priorityObj.color}`}>
              <Flag className="w-3 h-3" /> {priorityObj.label}
            </span>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          {/* Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              onBlur={() => title.trim() && updateTask({ title: title.trim() })}
              className="w-full bg-transparent text-xl font-semibold text-white focus:outline-none border-b border-transparent hover:border-slate-700 focus:border-blue-500 pb-1 transition-colors"
              placeholder="Task title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              onBlur={() => updateTask({ description: description || undefined })}
              rows={4}
              placeholder="Add a description..."
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 resize-none transition-colors"
            />
          </div>

          {/* Status */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block">Status</label>
            <div className="flex gap-2 flex-wrap">
              {STATUS_OPTIONS.map(s => (
                <button
                  key={s.value}
                  onClick={() => updateTask({ status: s.value, completed: s.value === 'done' })}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${task.status === s.value ? s.color + ' ring-2 ring-offset-2 ring-offset-[#1e293b] ring-blue-500/40' : 'text-slate-500 bg-slate-900/50 border-slate-700/50 hover:bg-slate-800'}`}
                >
                  {task.status === s.value && <span className="mr-1">✓</span>}{s.label}
                </button>
              ))}
            </div>
            {/* Move backwards */}
            {prevStatus[task.status] && (
              <button
                onClick={() => { const ps = prevStatus[task.status]!; moveTask(task.id, ps); }}
                className="mt-2 text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors"
              >
                ← Move back to {STATUS_OPTIONS.find(s => s.value === prevStatus[task.status])?.label}
              </button>
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block">Priority</label>
            <div className="flex gap-2">
              {PRIORITY_OPTIONS.map(p => (
                <button
                  key={p.value}
                  onClick={() => updateTask({ priority: p.value })}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${task.priority === p.value ? p.color + ' ring-2 ring-offset-2 ring-offset-[#1e293b] ring-blue-500/40' : 'text-slate-500 bg-slate-900/50 border-slate-700/50 hover:bg-slate-800'}`}
                >
                  <Flag className="w-3 h-3" /> {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block flex items-center gap-1.5">
              <Calendar className="w-3 h-3" /> Due Date
            </label>
            <input
              type="date"
              value={dueDateValue}
              onChange={e => updateTask({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
              className="bg-slate-900/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50 transition-colors w-full"
            />
          </div>

          {/* Project */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block flex items-center gap-1.5">
              <FolderKanban className="w-3 h-3" /> Project
            </label>
            <select
              value={task.projectId ?? ''}
              onChange={e => updateTask({ projectId: e.target.value || null })}
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
            >
              <option value="">No Project</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          {/* Date category */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block flex items-center gap-1.5">
              <Clock3 className="w-3 h-3" /> Schedule
            </label>
            <div className="flex gap-2">
              {(['today', 'weekend', 'upcoming'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => updateTask({ dateCategory: cat })}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold capitalize transition-all ${task.dateCategory === cat ? 'text-white bg-slate-700 border-slate-600' : 'text-slate-500 bg-slate-900/50 border-slate-700/50 hover:bg-slate-800'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Progress indicator */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
            {task.completed
              ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              : <Circle className="w-5 h-5 text-slate-600 shrink-0" />}
            <div>
              <p className="text-xs font-semibold text-slate-400">{task.completed ? 'Completed' : 'In progress'}</p>
              {project && <p className="text-[10px] text-slate-600 mt-0.5">Part of <span className="text-slate-400">{project.name}</span></p>}
            </div>
          </div>
        </div>

        {/* Footer: Delete */}
        <div className="px-6 py-4 border-t border-slate-800/80 shrink-0">
          {confirmDelete ? (
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-xl transition-colors">
                Yes, delete task
              </button>
              <button onClick={() => setConfirmDelete(false)} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold rounded-xl transition-colors">
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 text-sm font-semibold rounded-xl transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Delete Task
            </button>
          )}
        </div>
      </div>
    </>
  );
}
