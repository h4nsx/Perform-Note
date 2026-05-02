import { useState } from 'react';
import { Plus, MoreHorizontal, Clock, X, List, LayoutGrid, Flag, FileText, Link2 } from 'lucide-react';
import { Task } from '../types';
import { mockTasks, mockProjects } from '../data/mockData';

export default function TasksView() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  
  // Display Modes
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [filterMode, setFilterMode] = useState<'all' | 'today' | 'upcoming' | 'completed'>('all');

  // Inline Adding State
  const [addingInColumn, setAddingInColumn] = useState<Task['status'] | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskProjectId, setNewTaskProjectId] = useState<string>("");
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>('medium');

  const moveTask = (taskId: string, newStatus: Task['status']) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus, completed: newStatus === 'done' } : t));
  };

  const handleAddTask = (status: Task['status']) => {
    if (!newTaskTitle.trim()) {
      setAddingInColumn(null);
      return;
    }
    
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: newTaskTitle.trim(),
      projectId: newTaskProjectId === "" ? null : newTaskProjectId,
      dateCategory: 'today',
      dueDate: new Date().toISOString(),
      completed: status === 'done',
      status: status,
      priority: newTaskPriority
    };
    
    setTasks([...tasks, newTask]);
    setNewTaskTitle("");
    setNewTaskProjectId("");
    setNewTaskPriority("medium");
    setAddingInColumn(null);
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
    
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue - ${dd}/${mm}`;
    if (diffDays === 0) return `Today - ${dd}/${mm}`;
    if (diffDays === 1) return `1 day left - ${dd}/${mm}`;
    return `${diffDays} days left - ${dd}/${mm}`;
  };

  const filteredTasks = tasks.filter(t => {
    if (filterMode === 'completed') return t.completed;
    if (filterMode === 'today') return t.dateCategory === 'today' && !t.completed;
    if (filterMode === 'upcoming') return (t.dateCategory === 'weekend' || t.dateCategory === 'upcoming') && !t.completed;
    return true;
  });

  const columns: { id: Task['status'], title: string, color: string }[] = [
    { id: 'todo', title: 'To Do', color: 'border-slate-500' },
    { id: 'in-progress', title: 'In Progress', color: 'border-blue-500' },
    { id: 'done', title: 'Done', color: 'border-emerald-500' }
  ];

  const getPriorityBadge = (p: Task['priority']) => {
    if (p === 'high') return <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-400 bg-red-400/10 border border-red-400/20 px-1.5 py-0.5 rounded"><Flag className="w-3 h-3" /> High</span>;
    if (p === 'medium') return <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded"><Flag className="w-3 h-3" /> Med</span>;
    return <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-400/10 border border-blue-400/20 px-1.5 py-0.5 rounded"><Flag className="w-3 h-3" /> Low</span>;
  };

  const renderTaskCard = (task: Task, isList: boolean = false) => {
    const project = mockProjects.find(p => p.id === task.projectId);
    
    if (isList) {
      return (
        <div key={task.id} className="bg-slate-900/80 border border-slate-700/50 hover:border-slate-600 rounded-xl p-4 transition-all group flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4 flex-1">
             <input type="checkbox" checked={task.completed} onChange={() => moveTask(task.id, task.completed ? 'todo' : 'done')} className="w-5 h-5 rounded border-slate-600 bg-slate-900/50 text-blue-500 focus:ring-blue-500/30 cursor-pointer" />
             <div className="flex-1">
                <div className="flex items-center gap-3">
                  <p className={`text-sm font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.title}</p>
                  {getPriorityBadge(task.priority)}
                </div>
                {task.description && <p className="text-xs text-slate-500 mt-1 line-clamp-1">{task.description}</p>}
             </div>
          </div>
          
          <div className="flex items-center gap-6">
            {/* Linked Data Indicators */}
            <div className="flex gap-3 hidden md:flex">
              {task.linkedNotes && task.linkedNotes.length > 0 && (
                <div className="flex items-center gap-1 text-slate-400 text-xs" title="Linked Notes"><FileText className="w-3.5 h-3.5"/> {task.linkedNotes.length}</div>
              )}
              {task.linkedResources && task.linkedResources.length > 0 && (
                <div className="flex items-center gap-1 text-slate-400 text-xs" title="Linked Resources"><Link2 className="w-3.5 h-3.5"/> {task.linkedResources.length}</div>
              )}
            </div>

            <div className="w-32 hidden sm:block">
              {project ? (
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gradient-to-r ${project.color} opacity-80 text-white`}>{project.name}</span>
              ) : (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-400">General</span>
              )}
            </div>
            
            <div className="w-32 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-500/80 justify-end">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDueDate(task.dueDate)}</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div key={task.id} className="bg-slate-900/80 border border-slate-700/50 hover:border-slate-600 rounded-xl p-4 transition-all group cursor-pointer shadow-lg flex flex-col min-h-[140px]">
        <div className="flex justify-between items-start mb-3">
          <div className="flex gap-2">
              {project ? (
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gradient-to-r ${project.color} opacity-80 text-white`}>{project.name}</span>
              ) : (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-400">General</span>
              )}
          </div>
          {getPriorityBadge(task.priority)}
        </div>
        
        <p className={`text-sm font-medium mb-1 ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
          {task.title}
        </p>
        
        {task.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{task.description}</p>}
        
        <div className="flex items-center justify-between text-slate-500 mt-auto pt-3">
          <div className="flex gap-2">
            {task.linkedNotes && task.linkedNotes.length > 0 && <div title={`${task.linkedNotes.length} Notes`}><FileText className="w-3.5 h-3.5 text-slate-400" /></div>}
            {task.linkedResources && task.linkedResources.length > 0 && <div title={`${task.linkedResources.length} Resources`}><Link2 className="w-3.5 h-3.5 text-slate-400" /></div>}
          </div>
          
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-500/80">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDueDate(task.dueDate)}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col animate-fade-in pb-20 md:pb-0">
      {/* Header & Controls */}
      <div className="mb-6 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-2xl font-semibold text-white mb-1">Tasks</h3>
            <p className="text-slate-400 text-sm md:text-base">Manage all work including daily and project tasks.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-slate-900/50 p-1 rounded-lg border border-slate-700/50 flex">
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}><List className="w-4 h-4" /></button>
              <button onClick={() => setViewMode('board')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'board' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}><LayoutGrid className="w-4 h-4" /></button>
            </div>
            
            {viewMode === 'list' && (
              <button 
                onClick={() => { setAddingInColumn('todo'); setNewTaskTitle(""); }}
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

      {/* Main Content Area */}
      {viewMode === 'list' ? (
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
          {filteredTasks.length === 0 && (
             <div className="text-center py-12 text-slate-500 italic">No tasks match this filter.</div>
          )}
          {filteredTasks.map(t => renderTaskCard(t, true))}
        </div>
      ) : (
        <div className="flex-1 flex gap-6 overflow-x-auto pb-4 custom-scrollbar snap-x">
          {columns.map(col => (
            <div key={col.id} className="min-w-[280px] w-[320px] shrink-0 flex flex-col bg-[#1e293b]/40 rounded-2xl border border-slate-800/80 p-4 snap-center">
              <div className="flex items-center justify-between mb-4 px-2">
                <h4 className={`text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-white`}>
                  <div className={`w-3 h-3 rounded-full border-2 ${col.color}`}></div>
                  {col.title}
                  <span className="ml-2 text-slate-500 text-xs bg-slate-800 px-2 py-0.5 rounded-full">
                    {filteredTasks.filter(t => t.status === col.id).length}
                  </span>
                </h4>
                <button 
                  onClick={() => {
                    if (confirm(`Clear all tasks in ${col.title}?`)) {
                      setTasks(tasks.filter(t => t.status !== col.id));
                    }
                  }}
                  title="Clear Column"
                  className="text-slate-500 hover:text-red-400 transition-colors"
                >
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
                {filteredTasks.filter(t => t.status === col.id).map(t => renderTaskCard(t, false))}

                {/* Inline Add Task Input */}
                {addingInColumn === col.id && (
                  <div className="bg-slate-900/80 border border-blue-500/50 rounded-xl p-3 shadow-lg mt-2 animate-fade-in">
                    <input
                      autoFocus
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddTask(col.id);
                        if (e.key === 'Escape') { setAddingInColumn(null); setNewTaskTitle(""); }
                      }}
                      placeholder="Task title..."
                      className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-slate-500 mb-3"
                    />
                    
                    <div className="flex gap-2 mb-3">
                      <select 
                        value={newTaskProjectId}
                        onChange={(e) => setNewTaskProjectId(e.target.value)}
                        className="flex-1 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer"
                      >
                        <option value="">No Project</option>
                        {mockProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      
                      <select 
                        value={newTaskPriority}
                        onChange={(e) => setNewTaskPriority(e.target.value as any)}
                        className="w-24 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Med</option>
                        <option value="high">High</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => handleAddTask(col.id)} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded transition-colors">Save</button>
                      <button onClick={() => { setAddingInColumn(null); setNewTaskTitle(""); }} className="p-1.5 text-slate-500 hover:text-slate-300 transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                  </div>
                )}
              </div>
              
              {addingInColumn !== col.id && (
                <button 
                  onClick={() => { setAddingInColumn(col.id); setNewTaskTitle(""); }}
                  className="mt-3 py-2.5 w-full border border-dashed border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 rounded-xl text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors flex items-center justify-center gap-2 shrink-0"
                >
                  <Plus className="w-4 h-4" /> Add Task
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
