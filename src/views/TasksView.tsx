import { useState, useRef } from 'react';
import { Plus, Clock, X, List, LayoutGrid, Flag, FileText, Link2, ArrowRight, ArrowLeft, Trash2 } from 'lucide-react';
import { Task } from '../types';
import { useAppContext } from '../context/AppContext';
import TaskDetailSlideOver from '../components/TaskDetailSlideOver';

export default function TasksView() {
  const { tasks, setTasks, projects, moveTask } = useAppContext();
  
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [filterMode, setFilterMode] = useState<'all' | 'today' | 'upcoming' | 'completed'>('all');
  const [addingInColumn, setAddingInColumn] = useState<Task['status'] | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProjectId, setNewTaskProjectId] = useState<string>('');
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>('medium');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  
  // UX-14: styled confirmation instead of window.confirm
  const [clearingColumn, setClearingColumn] = useState<Task['status'] | null>(null);

  // UX-13: drag-and-drop state
  const dragTaskId = useRef<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<Task['status'] | null>(null);

  const handleDragStart = (taskId: string) => {
    dragTaskId.current = taskId;
  };
  const handleDragOver = (e: React.DragEvent, colId: Task['status']) => {
    e.preventDefault();
    setDragOverColumn(colId);
  };
  const handleDrop = (e: React.DragEvent, colId: Task['status']) => {
    e.preventDefault();
    if (dragTaskId.current) {
      moveTask(dragTaskId.current, colId);
      dragTaskId.current = null;
    }
    setDragOverColumn(null);
  };
  const handleDragLeave = () => setDragOverColumn(null);

  const handleAddTask = (status: Task['status']) => {
    if (!newTaskTitle.trim()) { setAddingInColumn(null); return; }
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: newTaskTitle.trim(),
      projectId: newTaskProjectId === '' ? null : newTaskProjectId,
      dateCategory: 'today',
      dueDate: new Date().toISOString(),
      completed: status === 'done',
      status,
      priority: newTaskPriority,
    };
    setTasks(prev => [...prev, newTask]);
    setNewTaskTitle('');
    setNewTaskProjectId('');
    setNewTaskPriority('medium');
    setAddingInColumn(null);
  };

  const confirmClearColumn = (colId: Task['status']) => {
    setTasks(prev => prev.filter(t => t.status !== colId));
    setClearingColumn(null);
  };

  const formatDueDate = (isoString?: string) => {
    if (!isoString) return 'No Date';
    const dueDate = new Date(isoString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dueDate);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const dd = String(dueDate.getDate()).padStart(2, '0');
    const mm = String(dueDate.getMonth() + 1).padStart(2, '0');
    if (diffDays < 0) return `${Math.abs(diffDays)}d overdue · ${dd}/${mm}`;
    if (diffDays === 0) return `Today · ${dd}/${mm}`;
    if (diffDays === 1) return `1 day left · ${dd}/${mm}`;
    return `${diffDays} days left · ${dd}/${mm}`;
  };

  const filteredTasks = tasks.filter(t => {
    if (filterMode === 'completed') return t.completed;
    if (filterMode === 'today') return t.dateCategory === 'today' && !t.completed;
    if (filterMode === 'upcoming') return (t.dateCategory === 'weekend' || t.dateCategory === 'upcoming') && !t.completed;
    return true;
  });

  const columns: { id: Task['status'], title: string, color: string, dotColor: string, nextStatus: Task['status'] | null }[] = [
    { id: 'todo', title: 'To Do', color: 'border-slate-500', dotColor: 'bg-slate-400', nextStatus: 'in-progress' },
    { id: 'in-progress', title: 'In Progress', color: 'border-blue-500', dotColor: 'bg-blue-400', nextStatus: 'done' },
    { id: 'done', title: 'Done', color: 'border-emerald-500', dotColor: 'bg-emerald-400', nextStatus: null },
  ];

  const getPriorityBadge = (p: Task['priority']) => {
    if (p === 'high') return <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-400 bg-red-400/10 border border-red-400/20 px-1.5 py-0.5 rounded"><Flag className="w-3 h-3" /> High</span>;
    if (p === 'medium') return <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded"><Flag className="w-3 h-3" /> Med</span>;
    return <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-400/10 border border-blue-400/20 px-1.5 py-0.5 rounded"><Flag className="w-3 h-3" /> Low</span>;
  };

  const deleteTask = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));

  const prevStatus: Record<Task['status'], Task['status'] | null> = {
    'todo': null,
    'in-progress': 'todo',
    'done': 'in-progress',
  };

  const renderTaskCard = (task: Task, isList: boolean = false, nextStatus: Task['status'] | null = null) => {
    const project = projects.find(p => p.id === task.projectId);

    if (isList) {
      return (
        <div key={task.id} className="bg-slate-900/80 border border-slate-700/50 hover:border-slate-600 rounded-xl p-4 transition-all group flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4 flex-1 cursor-pointer" onClick={() => setSelectedTaskId(task.id)}>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={e => { e.stopPropagation(); moveTask(task.id, task.completed ? 'todo' : 'done'); }}
              onClick={e => e.stopPropagation()}
              className="w-5 h-5 rounded border-slate-600 bg-slate-900/50 text-blue-500 focus:ring-blue-500/30 cursor-pointer"
              aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
            />
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <p className={`text-sm font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.title}</p>
                {getPriorityBadge(task.priority)}
              </div>
              {task.description && <p className="text-xs text-slate-500 mt-1 line-clamp-1">{task.description}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex gap-3">
              {task.linkedNotes && task.linkedNotes.length > 0 && <div className="flex items-center gap-1 text-slate-400 text-xs" title="Linked Notes"><FileText className="w-3.5 h-3.5"/>{task.linkedNotes.length}</div>}
              {task.linkedResources && task.linkedResources.length > 0 && <div className="flex items-center gap-1 text-slate-400 text-xs" title="Linked Resources"><Link2 className="w-3.5 h-3.5"/>{task.linkedResources.length}</div>}
            </div>
            <div className="w-32 hidden sm:block">
              {project
                ? <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gradient-to-r ${project.color} opacity-80 text-white`}>{project.name}</span>
                : <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-400">General</span>
              }
            </div>
            <div className="w-32 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-500/80 justify-end">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDueDate(task.dueDate)}</span>
            </div>
            {/* Delete button */}
            <button
              onClick={() => deleteTask(task.id)}
              className="p-1.5 text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 rounded-lg hover:bg-red-400/10"
              aria-label="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        key={task.id}
        draggable
        onDragStart={() => handleDragStart(task.id)}
        onClick={() => setSelectedTaskId(task.id)}
        className="bg-slate-900/80 border border-slate-700/50 hover:border-slate-600 rounded-xl p-4 transition-all group cursor-pointer shadow-lg flex flex-col min-h-[140px]"
      >
        <div className="flex justify-between items-start mb-3">
          <div className="flex gap-2">
            {project
              ? <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gradient-to-r ${project.color} opacity-80 text-white`}>{project.name}</span>
              : <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-400">General</span>
            }
          </div>
          {getPriorityBadge(task.priority)}
        </div>

        <p className={`text-sm font-medium mb-1 ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.title}</p>
        {task.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{task.description}</p>}

        <div className="flex items-center justify-between text-slate-500 mt-auto pt-3" onClick={e => e.stopPropagation()}>
          <div className="flex gap-2">
            {task.linkedNotes && task.linkedNotes.length > 0 && <div title={`${task.linkedNotes.length} Notes`}><FileText className="w-3.5 h-3.5 text-slate-400" /></div>}
            {task.linkedResources && task.linkedResources.length > 0 && <div title={`${task.linkedResources.length} Resources`}><Link2 className="w-3.5 h-3.5 text-slate-400" /></div>}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-500/80">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDueDate(task.dueDate)}</span>
            </div>
            {/* Move backwards */}
            {prevStatus[task.status] && (
              <button
                onClick={e => { e.stopPropagation(); moveTask(task.id, prevStatus[task.status]!); }}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-600 hover:text-white text-slate-500 transition-colors opacity-0 group-hover:opacity-100"
                aria-label={`Move back to ${prevStatus[task.status]}`}
                title="Move back"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}
            {/* Move forwards */}
            {nextStatus && (
              <button
                onClick={e => { e.stopPropagation(); moveTask(task.id, nextStatus); }}
                className="ml-0.5 p-1 rounded-lg bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-400 transition-colors opacity-0 group-hover:opacity-100"
                aria-label={`Move to ${columns.find(c => c.id === nextStatus)?.title}`}
                title={`Move to ${columns.find(c => c.id === nextStatus)?.title}`}
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col animate-fade-in pb-20 md:pb-0">
      {/* UX-14: Styled confirmation dialog (no window.confirm) */}
      {clearingColumn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setClearingColumn(null)} />
          <div className="relative bg-[#1e293b] border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Clear "{columns.find(c => c.id === clearingColumn)?.title}"?</h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  This will remove all {filteredTasks.filter(t => t.status === clearingColumn).length} tasks in this column. This cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setClearingColumn(null)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition-colors">Cancel</button>
              <button onClick={() => confirmClearColumn(clearingColumn)} className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-medium transition-colors">Clear All</button>
            </div>
          </div>
        </div>
      )}

      {/* Header & Controls */}
      <div className="mb-6 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-2xl font-semibold text-white mb-1">Tasks</h3>
            <p className="text-slate-400 text-sm md:text-base">Manage all work including daily and project tasks.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-900/50 p-1 rounded-lg border border-slate-700/50 flex">
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`} aria-label="List view"><List className="w-4 h-4" /></button>
              <button onClick={() => setViewMode('board')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'board' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`} aria-label="Board view"><LayoutGrid className="w-4 h-4" /></button>
            </div>
            {viewMode === 'list' && (
              <button
                onClick={() => { setAddingInColumn('todo'); setNewTaskTitle(''); }}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
              >
                <Plus className="w-4 h-4" /> New Task
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-2">Filters:</span>
          {(['all', 'today', 'upcoming', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterMode(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${filterMode === f ? 'bg-slate-700 text-white border border-slate-600' : 'bg-slate-800/50 text-slate-400 border border-transparent hover:bg-slate-800'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'list' ? (
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
          {/* Inline add for list mode */}
          {addingInColumn === 'todo' && (
            <div className="bg-slate-900/80 border border-blue-500/50 rounded-xl p-3 shadow-lg animate-fade-in">
              <input
                autoFocus
                type="text"
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleAddTask('todo');
                  if (e.key === 'Escape') { setAddingInColumn(null); setNewTaskTitle(''); }
                }}
                placeholder="Task title..."
                className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-slate-500 mb-3"
              />
              <div className="flex gap-2 mb-3">
                <select value={newTaskProjectId} onChange={e => setNewTaskProjectId(e.target.value)} className="flex-1 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer">
                  <option value="">No Project</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value as Task['priority'])} className="w-24 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer">
                  <option value="low">Low</option>
                  <option value="medium">Med</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleAddTask('todo')} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded transition-colors">Save</button>
                <button onClick={() => { setAddingInColumn(null); setNewTaskTitle(''); }} className="p-1.5 text-slate-500 hover:text-slate-300 transition-colors" aria-label="Cancel"><X className="w-4 h-4" /></button>
              </div>
            </div>
          )}
          {filteredTasks.length === 0 && addingInColumn === null && (
            <div className="text-center py-12 text-slate-500 italic">No tasks match this filter.</div>
          )}
          {filteredTasks.map(t => renderTaskCard(t, true))}
        </div>
      ) : (
        <div className="flex-1 flex gap-6 overflow-x-auto pb-4 custom-scrollbar snap-x">
          {columns.map(col => (
            <div
              key={col.id}
              className={`min-w-[280px] w-[320px] shrink-0 flex flex-col bg-[#1e293b]/40 rounded-2xl border-2 transition-colors p-4 snap-center ${
                dragOverColumn === col.id ? 'border-blue-500/60 bg-blue-500/5' : 'border-slate-800/80'
              }`}
              onDragOver={e => handleDragOver(e, col.id)}
              onDrop={e => handleDrop(e, col.id)}
              onDragLeave={handleDragLeave}
            >
              <div className="flex items-center justify-between mb-4 px-2">
                <h4 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-white">
                  <div className={`w-3 h-3 rounded-full ${col.dotColor}`}></div>
                  {col.title}
                  <span className="ml-2 text-slate-500 text-xs bg-slate-800 px-2 py-0.5 rounded-full">
                    {filteredTasks.filter(t => t.status === col.id).length}
                  </span>
                </h4>
                {/* UX-14: Styled confirmation, not window.confirm */}
                <button
                  onClick={() => {
                    if (filteredTasks.filter(t => t.status === col.id).length > 0) {
                      setClearingColumn(col.id);
                    }
                  }}
                  title="Clear column"
                  className="text-slate-600 hover:text-red-400 transition-colors p-1 rounded"
                  aria-label={`Clear all tasks in ${col.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
                {filteredTasks.filter(t => t.status === col.id).map(t => renderTaskCard(t, false, col.nextStatus))}

                {addingInColumn === col.id && (
                  <div className="bg-slate-900/80 border border-blue-500/50 rounded-xl p-3 shadow-lg mt-2 animate-fade-in">
                    <input
                      autoFocus
                      type="text"
                      value={newTaskTitle}
                      onChange={e => setNewTaskTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleAddTask(col.id);
                        if (e.key === 'Escape') { setAddingInColumn(null); setNewTaskTitle(''); }
                      }}
                      placeholder="Task title..."
                      className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-slate-500 mb-3"
                    />
                    <div className="flex gap-2 mb-3">
                      <select value={newTaskProjectId} onChange={e => setNewTaskProjectId(e.target.value)} className="flex-1 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer">
                        <option value="">No Project</option>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <select value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value as Task['priority'])} className="w-24 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer">
                        <option value="low">Low</option>
                        <option value="medium">Med</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleAddTask(col.id)} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded transition-colors">Save</button>
                      <button onClick={() => { setAddingInColumn(null); setNewTaskTitle(''); }} className="p-1.5 text-slate-500 hover:text-slate-300 transition-colors" aria-label="Cancel"><X className="w-4 h-4" /></button>
                    </div>
                  </div>
                )}
              </div>

              {addingInColumn !== col.id && (
                <button
                  onClick={() => { setAddingInColumn(col.id); setNewTaskTitle(''); }}
                  className="mt-3 py-2.5 w-full border border-dashed border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 rounded-xl text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors flex items-center justify-center gap-2 shrink-0"
                >
                  <Plus className="w-4 h-4" /> Add Task
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Task Detail Slide-over */}
      <TaskDetailSlideOver taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />
    </div>
  );
}
