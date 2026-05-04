import { useState } from 'react';
import { Search, Plus, FolderKanban, FileText, Link2, Clock, ArrowRight, Globe, File as FileIcon, X, CheckCircle2, CheckSquare, Trash2, Settings, ExternalLink } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import TaskDetailSlideOver from '../components/TaskDetailSlideOver';

export default function ProjectsView() {
  const {
    activeProjectId, setActiveProjectId,
    setActiveTab,
    navigateAndOpenNote,
    projects, setProjects,
    tasks, setTasks,
    notes, setNotes,
    resources,
  } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed' | 'archived'>('active');
  // renamed to projectTab to avoid conflict with context setActiveTab
  const [projectTab, setProjectTab] = useState<'overview' | 'tasks' | 'notes' | 'resources' | 'activity'>('overview');
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  // L-02: inline task input state for project header
  const [isAddingProjectTask, setIsAddingProjectTask] = useState(false);
  const [newProjectTaskTitle, setNewProjectTaskTitle] = useState('');
  // Task detail slide-over
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  // Resource open dialog: which resource id is being actioned
  const [resourceDialogId, setResourceDialogId] = useState<string | null>(null);
  // Project manage
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false);

  const activeProject = projects.find(p => p.id === activeProjectId) ?? null;
  
  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Derived data
  const projectTasks = tasks.filter(t => t.projectId === activeProjectId);
  const completedTasks = projectTasks.filter(t => t.completed).length;
  const progressPercent = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;
  const projectNotes = notes.filter(n => n.projectId === activeProjectId);
  const projectResources = resources.filter(r => r.projectId === activeProjectId);

  // Computed activity: recent tasks/notes for this project
  const projectActivity = [
    ...projectTasks.map(t => ({ id: t.id, type: 'task' as const, title: t.completed ? `Completed: ${t.title}` : `Task: ${t.title}`, time: t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'No date', entityId: t.id })),
    ...projectNotes.map(n => ({ id: n.id, type: 'note' as const, title: `Note: ${n.title || 'Untitled'}`, time: new Date(n.updatedAt).toLocaleDateString(), entityId: n.id })),
    ...projectResources.map(r => ({ id: r.id, type: 'resource' as const, title: `Resource: ${r.title}`, time: new Date(r.createdAt).toLocaleDateString(), entityId: r.id })),
  ].slice(0, 8);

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
    setActiveProjectId(newProject.id);
  };

  // L-02: inline task creation handler — stays on project tab
  const handleAddProjectTask = () => {
    if (!activeProjectId || !newProjectTaskTitle.trim()) {
      setIsAddingProjectTask(false);
      setNewProjectTaskTitle('');
      return;
    }
    const newTask = {
      id: `t-${Date.now()}`,
      title: newProjectTaskTitle.trim(),
      projectId: activeProjectId,
      dateCategory: 'today' as const,
      dueDate: new Date().toISOString(),
      completed: false,
      status: 'todo' as const,
      priority: 'medium' as const,
    };
    setTasks(prev => [...prev, newTask]);
    setNewProjectTaskTitle('');
    setIsAddingProjectTask(false);
    setProjectTab('tasks'); // switch to tasks tab within project
  };

  const handleAddProjectNote = () => {
    if (!activeProjectId) return;
    const newNote = {
      id: `n-${Date.now()}`,
      title: '',
      content: { type: 'doc', content: [{ type: 'paragraph' }] },
      projectId: activeProjectId,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      linkedTaskIds: [],
      linkedResourceIds: [],
    };
    setNotes(prev => [newNote, ...prev]);
    navigateAndOpenNote(newNote.id);
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes(prev => prev.filter(n => n.id !== noteId));
  };

  const handleChangeProjectStatus = (status: 'active' | 'completed' | 'archived') => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => p.id === activeProjectId ? { ...p, status } : p));
    setShowProjectMenu(false);
  };

  const handleDeleteProject = () => {
    if (!activeProjectId) return;
    setProjects(prev => prev.filter(p => p.id !== activeProjectId));
    setActiveProjectId(null);
    setConfirmDeleteProject(false);
    setShowProjectMenu(false);
  };

  return (
    <div className="h-full flex gap-6 animate-fade-in pb-20 md:pb-0 overflow-hidden">
      
      {/* LEFT SIDEBAR: Projects List */}
      <div className="w-72 flex flex-col bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl overflow-hidden shrink-0 hidden md:flex">
        <div className="p-4 border-b border-slate-800/80 flex flex-col gap-4 bg-slate-900/20">
           <div className="flex items-center justify-between">
             <h3 className="font-semibold text-white flex items-center gap-2"><FolderKanban className="w-4 h-4 text-purple-400"/> Workspaces</h3>
             <button onClick={() => setIsCreatingProject(true)} className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors" aria-label="New project"><Plus className="w-4 h-4"/></button>
           </div>
           {/* UX-08: inline project creation */}
           {isCreatingProject && (
             <div className="flex gap-2">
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
                 className="flex-1 bg-slate-900 border border-blue-500/50 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none"
               />
               <button onClick={handleCreateProject} className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors" aria-label="Save"><Plus className="w-4 h-4"/></button>
               <button onClick={() => { setIsCreatingProject(false); setNewProjectName(''); }} className="p-1.5 text-slate-400 hover:text-red-400 transition-colors" aria-label="Cancel"><X className="w-4 h-4"/></button>
             </div>
           )}
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
             <input type="text" placeholder="Search projects..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors" />
           </div>
           
           <div className="flex bg-slate-900/50 rounded-lg p-1">
             {(['active', 'completed', 'all'] as const).map(s => (
               <button key={s} onClick={() => setFilterStatus(s)} className={`flex-1 text-[10px] font-bold uppercase tracking-wider py-1.5 rounded-md transition-colors ${filterStatus === s ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>
                 {s}
               </button>
             ))}
           </div>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
          {filteredProjects.map(project => {
            const isActive = activeProjectId === project.id;
            const pt = tasks.filter(t => t.projectId === project.id);
            const pCompleted = pt.filter(t => t.completed).length;
            const pTotal = pt.length;
            const pct = pTotal > 0 ? Math.round((pCompleted / pTotal) * 100) : 0;
            
            return (
              <button key={project.id} onClick={() => setActiveProjectId(project.id)} className={`w-full text-left p-3 rounded-xl transition-all border ${isActive ? 'bg-slate-800/80 border-slate-600 shadow-md' : 'bg-slate-900/30 border-transparent hover:bg-slate-800/50'}`}>
                <div className="flex items-start justify-between mb-2">
                  <h4 className={`text-sm font-semibold truncate ${isActive ? 'text-white' : 'text-slate-200'}`}>{project.name}</h4>
                  {project.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                </div>
                
                <div className="w-full bg-slate-900 rounded-full h-1.5 mb-2 overflow-hidden">
                   <div className={`h-full rounded-full bg-gradient-to-r ${project.color}`} style={{ width: `${pct}%` }}></div>
                </div>
                
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                  <span>{pct}% Done</span>
                  <span>{pCompleted}/{pTotal} Tasks</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* MIDDLE: Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {activeProject ? (
          <>
            {/* Project Header */}
            <div className="bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl p-6 lg:p-8 mb-6 shadow-sm relative overflow-hidden shrink-0">
              {/* Background gradient accent */}
              <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${activeProject.color} opacity-10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/3`}></div>
              
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 relative z-10">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                     <h2 className="text-3xl font-extrabold text-white">{activeProject.name}</h2>
                     <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${activeProject.status === 'active' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                       {activeProject.status}
                     </span>
                     {/* Project manage menu */}
                     <div className="relative">
                       <button onClick={() => setShowProjectMenu(v => !v)} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-colors" aria-label="Manage project">
                         <Settings className="w-4 h-4" />
                       </button>
                       {showProjectMenu && (
                         <div className="absolute left-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-20 py-1 animate-fade-in">
                           <div className="px-3 py-2 border-b border-slate-700/50">
                             <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Change Status</p>
                           </div>
                           {(['active','completed','archived'] as const).map(s => (
                             <button key={s} onClick={() => handleChangeProjectStatus(s)}
                               className={`w-full text-left px-4 py-2 text-xs font-medium capitalize flex items-center gap-2 transition-colors hover:bg-slate-700 ${
                                 activeProject.status === s ? 'text-white' : 'text-slate-400'
                               }`}>
                               {activeProject.status === s && <span className="text-emerald-400">✓</span>} {s}
                             </button>
                           ))}
                           <div className="border-t border-slate-700/50 mt-1 pt-1">
                             {confirmDeleteProject ? (
                               <div className="px-3 py-2">
                                 <p className="text-[10px] text-red-400 mb-2">This deletes the project. Tasks and notes will remain.</p>
                                 <div className="flex gap-2">
                                   <button onClick={handleDeleteProject} className="flex-1 text-xs py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg">Delete</button>
                                   <button onClick={() => setConfirmDeleteProject(false)} className="flex-1 text-xs py-1.5 bg-slate-700 text-slate-300 rounded-lg">Cancel</button>
                                 </div>
                               </div>
                             ) : (
                               <button onClick={() => setConfirmDeleteProject(true)} className="w-full text-left px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors">
                                 <Trash2 className="w-3.5 h-3.5" /> Delete Project
                               </button>
                             )}
                           </div>
                         </div>
                       )}
                     </div>
                  </div>
                  <p className="text-slate-400 text-sm max-w-2xl leading-relaxed mb-6">{activeProject.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    {/* L-02: inline task title input */}
                    {isAddingProjectTask ? (
                      <div className="flex items-center gap-2">
                        <input
                          autoFocus
                          type="text"
                          value={newProjectTaskTitle}
                          onChange={e => setNewProjectTaskTitle(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleAddProjectTask();
                            if (e.key === 'Escape') { setIsAddingProjectTask(false); setNewProjectTaskTitle(''); }
                          }}
                          placeholder="Task name..."
                          className="bg-slate-900 border border-blue-500/50 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none w-48"
                        />
                        <button onClick={handleAddProjectTask} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition-colors">Add</button>
                        <button onClick={() => { setIsAddingProjectTask(false); setNewProjectTaskTitle(''); }} className="p-1.5 text-slate-400 hover:text-red-400" aria-label="Cancel"><X className="w-4 h-4"/></button>
                      </div>
                    ) : (
                      <button onClick={() => setIsAddingProjectTask(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-500/20">
                        <Plus className="w-4 h-4"/> Task
                      </button>
                    )}
                    <button onClick={handleAddProjectNote} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-700">
                      <FileText className="w-4 h-4 text-emerald-400"/> Note
                    </button>
                    {/* L-05: navigate to vault tab (filtered by project via the project filter in ResourcesView) */}
                    <button onClick={() => setActiveTab('vault')} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-700">
                      <Link2 className="w-4 h-4 text-purple-400"/> Resource Vault
                    </button>
                  </div>
                </div>
                
                {/* Large Progress Indicator */}
                <div className="w-48 bg-slate-900/60 border border-slate-700/50 rounded-xl p-4 shrink-0">
                   <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
                     Overall Progress <span className="text-white text-xs">{progressPercent}%</span>
                   </p>
                   <div className="w-full bg-slate-800 rounded-full h-2 mb-3 overflow-hidden">
                      <div className={`h-full rounded-full bg-gradient-to-r ${activeProject.color} transition-all duration-500`} style={{ width: `${progressPercent}%` }}></div>
                   </div>
                   <div className="flex justify-between text-xs text-slate-400">
                     <span>{completedTasks} Done</span>
                     <span>{projectTasks.length - completedTasks} Left</span>
                   </div>
                </div>
              </div>
            </div>
            
            {/* Tabs Navigation */}
            <div className="flex items-center gap-6 border-b border-slate-800/80 mb-6 shrink-0 px-2 overflow-x-auto custom-scrollbar">
               {(['overview', 'tasks', 'notes', 'resources', 'activity'] as const).map(tab => (
                 <button
                   key={tab}
                   onClick={() => setProjectTab(tab)}
                   className={`pb-3 text-sm font-semibold capitalize transition-colors relative whitespace-nowrap ${projectTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
                 >
                   {tab}
                   {projectTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-t-full"></div>}
                 </button>
               ))}
            </div>
            
            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pb-10">
               {projectTab === 'overview' && (
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   {/* Recent Tasks */}
                   <div className="bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2"><CheckSquare className="w-4 h-4 text-blue-400"/> Pending Tasks</h3>
                        <button onClick={() => setProjectTab('tasks')} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">View All <ArrowRight className="w-3 h-3"/></button>
                      </div>
                      <div className="space-y-3">
                         {projectTasks.filter(t => !t.completed).slice(0, 4).map(task => (
                           <div key={task.id} className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-3 flex items-center gap-3">
                             <div className="w-4 h-4 rounded border border-slate-500 shrink-0"></div>
                             <p className="text-sm text-slate-200 truncate">{task.title}</p>
                           </div>
                         ))}
                         {projectTasks.filter(t => !t.completed).length === 0 && <p className="text-slate-500 text-sm italic py-4 text-center">No pending tasks.</p>}
                      </div>
                   </div>
                   
                   {/* Recent Notes */}
                   <div className="bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-400"/> Documentation</h3>
                        <button onClick={() => setProjectTab('notes')} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">View All <ArrowRight className="w-3 h-3"/></button>
                      </div>
                      <div className="space-y-3">
                         {projectNotes.slice(0, 3).map(note => (
                           <div key={note.id} className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-3 flex items-center justify-between gap-3 group cursor-pointer hover:border-slate-500 transition-colors">
                             <div className="flex items-center gap-3 min-w-0">
                               <div className="p-2 bg-slate-800 rounded-lg text-emerald-400 shrink-0"><FileText className="w-4 h-4"/></div>
                               <div className="truncate">
                                 <p className="text-sm font-medium text-slate-200 truncate">{note.title || 'Untitled Note'}</p>
                                 <p className="text-[10px] uppercase tracking-wider text-slate-500">{new Date(note.updatedAt).toLocaleDateString()}</p>
                               </div>
                             </div>
                             <ArrowRight className="w-4 h-4 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"/>
                           </div>
                         ))}
                         {projectNotes.length === 0 && <p className="text-slate-500 text-sm italic py-4 text-center">No documentation yet.</p>}
                      </div>
                   </div>
                 </div>
               )}
               
               {projectTab === 'tasks' && (
                 <div className="space-y-2">
                   {projectTasks.map(task => (
                     <div key={task.id} onClick={() => setSelectedTaskId(task.id)}
                       className="bg-[#1e293b]/40 border border-slate-800/80 hover:border-slate-600 rounded-xl p-4 transition-all flex items-center justify-between cursor-pointer group">
                       <div className="flex items-center gap-4">
                         <div className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer ${
                           task.completed ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-slate-900/50 border-slate-600'
                         }`} onClick={e => { e.stopPropagation(); setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed, status: !t.completed ? 'done' : 'todo' } : t)); }}>
                           {task.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                         </div>
                         <div>
                           <p className={`text-sm font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.title}</p>
                           {task.description && <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>}
                         </div>
                       </div>
                       <div className="flex items-center gap-3 text-xs">
                         <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${
                           task.status === 'todo' ? 'bg-slate-800 text-slate-400 border-slate-700'
                           : task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                           : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                         }`}>{task.status.replace('-',' ')}</span>
                         <ArrowRight className="w-3.5 h-3.5 text-slate-600 opacity-0 group-hover:opacity-100" />
                       </div>
                     </div>
                   ))}
                   {projectTasks.length === 0 && <p className="text-slate-500 text-center py-12">No tasks created for this project.</p>}
                 </div>
               )}
               
               {projectTab === 'notes' && (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {projectNotes.map(note => (
                     <div key={note.id} className="bg-[#1e293b]/40 border border-slate-800/80 hover:border-slate-600 rounded-xl p-5 transition-all cursor-pointer group flex flex-col min-h-[140px] relative">
                        <button onClick={() => handleDeleteNote(note.id)}
                          className="absolute top-3 right-3 p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                          aria-label="Delete note">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div onClick={() => navigateAndOpenNote(note.id)} className="flex-1 flex flex-col">
                          <h4 className="font-semibold text-slate-200 group-hover:text-blue-400 transition-colors mb-2 pr-8">{note.title || 'Untitled Note'}</h4>
                          <div className="flex flex-wrap gap-1.5 mb-4 mt-auto pt-4">
                            {note.tags.map(t => <span key={t} className="text-[10px] px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded border border-slate-700">#{t}</span>)}
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 border-t border-slate-800/80 pt-3">
                             <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                             <span className="flex items-center gap-1 group-hover:text-blue-400 transition-colors">Open <ArrowRight className="w-3 h-3"/></span>
                          </div>
                        </div>
                     </div>
                   ))}
                   {projectNotes.length === 0 && <div className="col-span-full text-center py-12 text-slate-500">No notes found.</div>}
                 </div>
               )}
               
               {projectTab === 'resources' && (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {projectResources.map(resource => (
                     <div key={resource.id} onClick={() => setResourceDialogId(resource.id)}
                       className="bg-[#1e293b]/40 border border-slate-800/80 hover:border-slate-600 rounded-xl p-4 transition-all group flex items-start gap-3 cursor-pointer">
                       <div className={`p-2.5 rounded-lg shrink-0 ${resource.type === 'pdf' ? 'bg-rose-500/10 text-rose-400' : 'bg-blue-500/10 text-blue-400'}`}>
                         {resource.type === 'pdf' ? <FileIcon className="w-5 h-5"/> : <Globe className="w-5 h-5"/>}
                       </div>
                       <div className="min-w-0 flex-1">
                         <h4 className="font-semibold text-slate-200 truncate group-hover:text-blue-400 transition-colors">{resource.title}</h4>
                         <p className="text-xs text-slate-500 truncate mb-2">{resource.domain || resource.link}</p>
                         <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-600">
                           <span>{new Date(resource.createdAt).toLocaleDateString()}</span>
                           <span className="flex items-center gap-1 group-hover:text-blue-400 transition-colors">Open <ArrowRight className="w-3 h-3"/></span>
                         </div>
                       </div>
                     </div>
                   ))}
                   {projectResources.length === 0 && (
                     <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-500 bg-[#1e293b]/20 border border-dashed border-slate-800/80 rounded-2xl">
                        <Link2 className="w-12 h-12 mb-4 text-slate-700" />
                        <p>No resources linked to this project yet.</p>
                     </div>
                   )}
                 </div>
               )}
               
               {projectTab === 'activity' && (
                 <div className="bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl p-6">
                    {projectActivity.length === 0 && (
                      <p className="text-slate-500 text-center py-8">No activity yet. Add tasks, notes, or resources to this project.</p>
                    )}
                    <div className="space-y-6">
                      {projectActivity.map((event, i) => (
                        <div key={event.id} className="flex gap-4 relative cursor-pointer group"
                          onClick={() => {
                            if (event.type === 'note') navigateAndOpenNote(event.entityId);
                            else if (event.type === 'task') setSelectedTaskId(event.entityId);
                          }}>
                          {i !== projectActivity.length - 1 && <div className="absolute left-4 top-8 bottom-[-24px] w-px bg-slate-800"></div>}
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border-2 border-slate-900 z-10 text-slate-400 group-hover:bg-blue-600/20 group-hover:text-blue-400 transition-colors">
                             {event.type === 'note' ? <FileText className="w-3.5 h-3.5"/> : event.type === 'resource' ? <Link2 className="w-3.5 h-3.5"/> : <CheckSquare className="w-3.5 h-3.5"/>}
                          </div>
                          <div className="pt-1.5 flex-1">
                            <p className="text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors">{event.title}</p>
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5"><Clock className="w-3 h-3"/> {event.time}</p>
                          </div>
                          {event.type !== 'resource' && <ArrowRight className="w-4 h-4 text-slate-600 opacity-0 group-hover:opacity-100 mt-2" />}
                        </div>
                      ))}
                    </div>
                 </div>
               )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-4 bg-[#1e293b]/20">
             <FolderKanban className="w-12 h-12 text-slate-700" />
             <p>Select a project workspace or create a new one.</p>
             {/* UX-20: actionable empty state */}
             <button onClick={() => setIsCreatingProject(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors">
               <Plus className="w-4 h-4"/> New Project
             </button>
          </div>
        )}
      </div>

      {/* Task Detail Slide-over */}
      <TaskDetailSlideOver taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />

      {/* Resource open dialog */}
      {resourceDialogId && (() => {
        const res = resources.find(r => r.id === resourceDialogId);
        if (!res) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={() => setResourceDialogId(null)}>
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
            <div className="relative bg-[#1e293b] border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
              <div className="flex items-start gap-3 mb-5">
                <div className={`p-2.5 rounded-lg shrink-0 ${res.type === 'pdf' ? 'bg-rose-500/10 text-rose-400' : 'bg-blue-500/10 text-blue-400'}`}>
                  {res.type === 'pdf' ? <FileIcon className="w-5 h-5"/> : <Globe className="w-5 h-5"/>}
                </div>
                <div className="min-w-0">
                  <h3 className="text-white font-semibold truncate">{res.title}</h3>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{res.domain || res.link}</p>
                </div>
              </div>
              <div className="space-y-2">
                <a href={res.link} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 w-full px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors">
                  <ExternalLink className="w-4 h-4" /> Open {res.type === 'pdf' ? 'File' : 'Link'}
                </a>
                <button onClick={() => { setActiveTab('vault'); setResourceDialogId(null); }}
                  className="flex items-center gap-2 w-full px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition-colors">
                  <Link2 className="w-4 h-4" /> Go to Resource Vault
                </button>
                <button onClick={() => setResourceDialogId(null)}
                  className="flex items-center gap-2 w-full px-4 py-3 bg-transparent text-slate-500 hover:text-slate-300 text-sm font-medium rounded-xl transition-colors">
                  <X className="w-4 h-4" /> Cancel
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
