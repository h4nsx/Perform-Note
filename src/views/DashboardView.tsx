import { useState } from 'react';
import { FolderKanban, FileText, Activity, ArrowRight, Clock, Plus, X, Flag } from 'lucide-react';
import { Task } from '../types';
import { useAppContext } from '../context/AppContext';
import TaskDetailSlideOver from '../components/TaskDetailSlideOver';

export default function DashboardView() {
  const {
    setActiveTab, navigateAndOpenProject, navigateAndOpenNote,
    projects, setProjects,
    tasks, setTasks,
    notes, setNotes,
  } = useAppContext();

  // Quick-action inline create states
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>('medium');
  const [newTaskProjectId, setNewTaskProjectId] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const todayTasks = tasks.filter(t => t.dateCategory === 'today');
  const upcomingTasks = tasks.filter(t => t.dateCategory === 'weekend' || t.dateCategory === 'upcoming');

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
    let daysLeftText = '';
    if (diffDays < 0) daysLeftText = `${Math.abs(diffDays)}d overdue`;
    else if (diffDays === 0) daysLeftText = `Today`;
    else if (diffDays === 1) daysLeftText = `1 day left`;
    else daysLeftText = `${diffDays} days left`;
    return `${daysLeftText} · ${dd}/${mm}`;
  };

  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) { setIsCreatingTask(false); return; }
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: newTaskTitle.trim(),
      projectId: newTaskProjectId || null,
      dateCategory: 'today',
      dueDate: newTaskDueDate ? new Date(newTaskDueDate).toISOString() : new Date().toISOString(),
      completed: false,
      status: 'todo',
      priority: newTaskPriority,
    };
    setTasks(prev => [...prev, newTask]);
    setNewTaskTitle('');
    setNewTaskPriority('medium');
    setNewTaskProjectId('');
    setNewTaskDueDate('');
    setIsCreatingTask(false);
  };

  const handleCreateNote = () => {
    if (!newNoteTitle.trim()) { setIsCreatingNote(false); return; }
    const newNote = {
      id: `n-${Date.now()}`,
      title: newNoteTitle.trim(),
      content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '' }] }] },
      projectId: null,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      linkedTaskIds: [],
      linkedResourceIds: [],
    };
    setNotes(prev => [newNote, ...prev]);
    setNewNoteTitle('');
    setIsCreatingNote(false);
    navigateAndOpenNote(newNote.id);
  };

  const handleCreateProject = () => {
    if (!newProjectName.trim()) { setIsCreatingProject(false); return; }
    const newProject = {
      id: `p-${Date.now()}`,
      name: newProjectName.trim(),
      description: 'A new workspace',
      color: 'from-blue-500 to-cyan-500',
      status: 'active' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tasksCompleted: 0,
      tasksTotal: 0,
    };
    setProjects(prev => [newProject, ...prev]);
    setNewProjectName('');
    setIsCreatingProject(false);
    navigateAndOpenProject(newProject.id);
  };

  const toggleTaskComplete = (taskId: string) => {
    setTasks(prev => prev.map(t =>
      t.id === taskId
        ? { ...t, completed: !t.completed, status: !t.completed ? 'done' : 'todo' }
        : t
    ));
  };

  const renderTaskList = (taskList: Task[], emptyMessage: string) => (
    <div className="space-y-2">
      {taskList.length === 0 && <p className="text-slate-500 text-sm italic">{emptyMessage}</p>}
      {taskList.slice(0, 5).map(task => {
        const project = projects.find(p => p.id === task.projectId);
        return (
          <div key={task.id} className="flex items-start gap-3 p-2.5 hover:bg-slate-800/50 rounded-lg cursor-pointer transition-colors group border border-transparent hover:border-slate-700/50">
            {/* Checkbox — toggles completion inline */}
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTaskComplete(task.id)}
              onClick={e => e.stopPropagation()}
              className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-900/50 text-blue-500 focus:ring-blue-500/30 cursor-pointer flex-shrink-0"
              aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
            />
            {/* Clickable text area opens detail slide-over */}
            <div className="flex-1 min-w-0" onClick={() => setSelectedTaskId(task.id)}>
              <p className={`text-sm truncate ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200 group-hover:text-white transition-colors'}`}>{task.title}</p>
              <div className="flex items-center gap-3 mt-1">
                {project && <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">{project.name}</span>}
                <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-500/80">
                  <Clock className="w-3 h-3" />
                  {formatDueDate(task.dueDate)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const recentNotes = notes.slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-20 md:pb-0">
      <div className="mb-8">
        <h3 className="text-2xl font-semibold text-white mb-1">Command Center</h3>
        <p className="text-slate-400 text-sm md:text-base">Here is what's happening across your Personal OS today.</p>
      </div>

      {/* 1. Quick Actions — UX-04: actually creates entities inline */}
      <div>
        <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Create Task — rich inline form, stays on Dashboard */}
          <div className="bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/30 hover:border-blue-500/60 rounded-2xl p-4 transition-all shadow-lg">
            {isCreatingTask ? (
              <div className="flex flex-col gap-2.5 animate-fade-in">
                <input
                  autoFocus
                  type="text"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCreateTask();
                    if (e.key === 'Escape') { setIsCreatingTask(false); setNewTaskTitle(''); }
                  }}
                  placeholder="Task title..."
                  className="w-full bg-slate-900/70 border border-blue-500/50 rounded-xl px-3 py-2 text-sm text-white focus:outline-none placeholder-slate-500"
                />
                {/* Priority chips */}
                <div className="flex gap-1.5">
                  {(['high','medium','low'] as const).map(p => (
                    <button key={p} onClick={() => setNewTaskPriority(p)}
                      className={`flex-1 text-[10px] font-bold uppercase px-2 py-1 rounded-lg border transition-colors flex items-center justify-center gap-1 ${
                        newTaskPriority === p
                          ? p === 'high' ? 'bg-red-500/20 border-red-500/40 text-red-400' : p === 'medium' ? 'bg-amber-500/20 border-amber-500/40 text-amber-400' : 'bg-blue-500/20 border-blue-500/40 text-blue-400'
                          : 'bg-slate-900 border-slate-700 text-slate-500 hover:bg-slate-800'
                      }`}>
                      <Flag className="w-2.5 h-2.5" /> {p}
                    </button>
                  ))}
                </div>
                {/* Project */}
                <select value={newTaskProjectId} onChange={e => setNewTaskProjectId(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none">
                  <option value="">No Project</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {/* Due date */}
                <input type="date" value={newTaskDueDate} onChange={e => setNewTaskDueDate(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none" />
                <div className="flex gap-2 pt-1">
                  <button onClick={handleCreateTask} className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors">Add Task</button>
                  <button onClick={() => { setIsCreatingTask(false); setNewTaskTitle(''); }} className="p-1.5 text-slate-400 hover:text-red-400" aria-label="Cancel"><X className="w-4 h-4" /></button>
                </div>
              </div>
            ) : (
              <button onClick={() => setIsCreatingTask(true)} className="w-full flex items-center gap-4 group text-left">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white">Create Task</h4>
                  <p className="text-xs text-slate-500">Add a new to-do item</p>
                </div>
              </button>
            )}
          </div>

          {/* New Note */}
          <div className="bg-gradient-to-br from-emerald-600/20 to-emerald-900/20 border border-emerald-500/30 hover:border-emerald-500/60 rounded-2xl p-4 transition-all shadow-lg">
            {isCreatingNote ? (
              <div className="flex flex-col gap-3">
                <input
                  autoFocus
                  type="text"
                  value={newNoteTitle}
                  onChange={e => setNewNoteTitle(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCreateNote();
                    if (e.key === 'Escape') { setIsCreatingNote(false); setNewNoteTitle(''); }
                  }}
                  placeholder="Note title..."
                  className="w-full bg-slate-900/70 border border-emerald-500/50 rounded-xl px-3 py-2 text-sm text-white focus:outline-none placeholder-slate-500"
                />
                <div className="flex gap-2">
                  <button onClick={handleCreateNote} className="flex-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors">Create & Open</button>
                  <button onClick={() => { setIsCreatingNote(false); setNewNoteTitle(''); }} className="p-1.5 text-slate-400 hover:text-red-400 transition-colors" aria-label="Cancel"><X className="w-4 h-4" /></button>
                </div>
              </div>
            ) : (
              <button onClick={() => setIsCreatingNote(true)} className="w-full flex items-center gap-4 group text-left">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white">New Note</h4>
                  <p className="text-xs text-slate-500">Draft a document</p>
                </div>
              </button>
            )}
          </div>

          {/* New Project */}
          <div className="bg-gradient-to-br from-purple-600/20 to-purple-900/20 border border-purple-500/30 hover:border-purple-500/60 rounded-2xl p-4 transition-all shadow-lg">
            {isCreatingProject ? (
              <div className="flex flex-col gap-3">
                <input
                  autoFocus
                  type="text"
                  value={newProjectName}
                  onChange={e => setNewProjectName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCreateProject();
                    if (e.key === 'Escape') { setIsCreatingProject(false); setNewProjectName(''); }
                  }}
                  placeholder="Project name..."
                  className="w-full bg-slate-900/70 border border-purple-500/50 rounded-xl px-3 py-2 text-sm text-white focus:outline-none placeholder-slate-500"
                />
                <div className="flex gap-2">
                  <button onClick={handleCreateProject} className="flex-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium rounded-lg transition-colors">Create & Open</button>
                  <button onClick={() => { setIsCreatingProject(false); setNewProjectName(''); }} className="p-1.5 text-slate-400 hover:text-red-400 transition-colors" aria-label="Cancel"><X className="w-4 h-4" /></button>
                </div>
              </div>
            ) : (
              <button onClick={() => setIsCreatingProject(true)} className="w-full flex items-center gap-4 group text-left">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white">New Project</h4>
                  <p className="text-xs text-slate-500">Initialize a workspace</p>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Active Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase">Active Projects</h3>
          <button onClick={() => setActiveTab('projects')} className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1">View All <ArrowRight className="w-3 h-3"/></button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projects.filter(p => p.status === 'active').map(project => {
            const pt = tasks.filter(t => t.projectId === project.id);
            const completed = pt.filter(t => t.completed).length;
            const pct = pt.length > 0 ? Math.round((completed / pt.length) * 100) : 0;
            return (
              <div key={project.id} onClick={() => navigateAndOpenProject(project.id)} className="bg-[#1e293b]/60 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700 transition-colors cursor-pointer group shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${project.color} flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity`}>
                    <FolderKanban className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-medium text-slate-500 bg-slate-800 px-2 py-1 rounded-full">{completed}/{pt.length} Tasks</span>
                </div>
                <h4 className="text-white font-medium mb-3">{project.name}</h4>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${project.color} transition-all duration-500`} style={{ width: `${pct}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Tasks & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase flex items-center gap-2 mb-6">
            <div className="w-2 h-2 rounded-full bg-blue-400"></div> Today's Tasks
          </h3>
          {renderTaskList(todayTasks, "You have no tasks scheduled for today.")}
        </div>
        <div className="bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase flex items-center gap-2 mb-6">
            <div className="w-2 h-2 rounded-full bg-amber-400"></div> Upcoming Deadlines
          </h3>
          {renderTaskList(upcomingTasks, "No upcoming deadlines on the horizon.")}
        </div>
      </div>

      {/* 4. Notes & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notes */}
        <div className="bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" /> Recent Notes
            </h3>
            {/* UX-05: wired up */}
            <button onClick={() => setActiveTab('notes')} className="text-xs font-medium text-emerald-400 hover:text-emerald-300">Open Notes</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recentNotes.map(note => (
              <div key={note.id} onClick={() => navigateAndOpenNote(note.id)} className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/30 rounded-xl p-4 cursor-pointer transition-colors">
                <h4 className="text-sm font-medium text-slate-200 mb-2 truncate">{note.title || 'Untitled Note'}</h4>
                <p className="text-[10px] text-slate-600 mt-3 uppercase tracking-wider">
                  Edited {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </p>
              </div>
            ))}
            {recentNotes.length === 0 && (
              <div className="col-span-2 text-center py-6">
                <p className="text-slate-500 text-sm">No notes yet.</p>
                <button onClick={() => setIsCreatingNote(true)} className="mt-2 text-xs text-emerald-400 hover:text-emerald-300 font-medium">Create your first note →</button>
              </div>
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase flex items-center gap-2 mb-6">
            <Activity className="w-4 h-4 text-purple-400" /> Activity Feed
          </h3>
          <div className="space-y-6">
            {tasks.filter(t => t.completed).slice(0, 3).map((task, i, arr) => (
              <div key={task.id} className="flex gap-4">
                <div className="mt-1">
                  <div className="w-2 h-2 rounded-full bg-blue-400 ring-4 ring-[#1e293b]"></div>
                  {i < arr.length - 1 && <div className="w-0.5 h-full bg-slate-800 ml-[3px] mt-2"></div>}
                </div>
                <div className="pb-2">
                  <p className="text-sm text-slate-300">Completed <span className="font-semibold text-white">{task.title}</span></p>
                  <p className="text-xs text-slate-500 mt-1">{task.projectId ? projects.find(p => p.id === task.projectId)?.name ?? 'General' : 'General'}</p>
                </div>
              </div>
            ))}
            {tasks.filter(t => t.completed).length === 0 && (
              <p className="text-slate-500 text-sm italic">No completed tasks yet. Get to work!</p>
            )}
          </div>
        </div>
      </div>

      {/* Task Detail Slide-over */}
      <TaskDetailSlideOver taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />
    </div>
  );
}
