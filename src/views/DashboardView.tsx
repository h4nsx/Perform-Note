import { FolderKanban, FileText, CheckSquare, Activity, ArrowRight, Clock } from 'lucide-react';
import { Task } from '../types';
import { mockProjects, mockTasks } from '../data/mockData';

export default function DashboardView() {
  const todayTasks = mockTasks.filter(t => t.dateCategory === 'today');
  const upcomingTasks = mockTasks.filter(t => t.dateCategory === 'weekend' || t.dateCategory === 'upcoming');

  const formatDueDate = (isoString?: string) => {
    if (!isoString) return 'No Date';
    const dueDate = new Date(isoString);
    const today = new Date();
    
    // reset hours to only compare days
    today.setHours(0, 0, 0, 0);
    const target = new Date(dueDate);
    target.setHours(0, 0, 0, 0);
  
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const dd = String(dueDate.getDate()).padStart(2, '0');
    const mm = String(dueDate.getMonth() + 1).padStart(2, '0');
    
    let daysLeftText = '';
    if (diffDays < 0) daysLeftText = `${Math.abs(diffDays)} days overdue`;
    else if (diffDays === 0) daysLeftText = `Today`;
    else if (diffDays === 1) daysLeftText = `1 day left`;
    else daysLeftText = `${diffDays} days left`;
  
    return `${daysLeftText} - ${dd}/${mm}`;
  };

  const renderTaskList = (tasks: Task[], emptyMessage: string) => (
    <div className="space-y-2">
      {tasks.length === 0 && <p className="text-slate-500 text-sm italic">{emptyMessage}</p>}
      {tasks.slice(0, 5).map(task => {
        const project = mockProjects.find(p => p.id === task.projectId);
        return (
          <label key={task.id} className="flex items-start gap-3 p-2.5 hover:bg-slate-800/50 rounded-lg cursor-pointer transition-colors group border border-transparent hover:border-slate-700/50">
            <input type="checkbox" defaultChecked={task.completed} className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-900/50 text-blue-500 focus:ring-blue-500/30 cursor-pointer flex-shrink-0" />
            <div className="flex-1 min-w-0">
               <p className={`text-sm truncate ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200 group-hover:text-white transition-colors'}`}>{task.title}</p>
               <div className="flex items-center gap-3 mt-1">
                 {project && <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">{project.name}</span>}
                 <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-500/80">
                   <Clock className="w-3 h-3" />
                   {formatDueDate(task.dueDate)}
                 </span>
               </div>
            </div>
          </label>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-20 md:pb-0">
      <div className="mb-8">
        <h3 className="text-2xl font-semibold text-white mb-1">Command Center</h3>
        <p className="text-slate-400 text-sm md:text-base">Here is what's happening across your Personal OS today.</p>
      </div>

      {/* 1. Quick Actions */}
      <div>
        <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button className="bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/30 hover:border-blue-500/60 rounded-2xl p-4 flex items-center gap-4 transition-all group shadow-lg">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white">Create Task</h4>
              <p className="text-xs text-slate-500">Add a new to-do item</p>
            </div>
          </button>
          
          <button className="bg-gradient-to-br from-emerald-600/20 to-emerald-900/20 border border-emerald-500/30 hover:border-emerald-500/60 rounded-2xl p-4 flex items-center gap-4 transition-all group shadow-lg">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <FileText className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white">New Note</h4>
              <p className="text-xs text-slate-500">Draft a document</p>
            </div>
          </button>
          
          <button className="bg-gradient-to-br from-purple-600/20 to-purple-900/20 border border-purple-500/30 hover:border-purple-500/60 rounded-2xl p-4 flex items-center gap-4 transition-all group shadow-lg">
            <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white">New Project</h4>
              <p className="text-xs text-slate-500">Initialize a workspace</p>
            </div>
          </button>
        </div>
      </div>

      {/* 2. Active Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase">Active Projects</h3>
          <button className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1">View All <ArrowRight className="w-3 h-3"/></button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mockProjects.map(project => (
            <div key={project.id} className="bg-[#1e293b]/60 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700 transition-colors cursor-pointer group shadow-lg">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${project.color} flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity`}>
                  <FolderKanban className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-slate-500 bg-slate-800 px-2 py-1 rounded-full">{project.tasksCompleted}/{project.tasksTotal} Tasks</span>
              </div>
              <h4 className="text-white font-medium mb-3">{project.name}</h4>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${project.color}`} style={{ width: `${(project.tasksCompleted / project.tasksTotal) * 100}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Tasks & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <div className="bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase flex items-center gap-2 mb-6">
             <div className="w-2 h-2 rounded-full bg-blue-400"></div> Today's Tasks
          </h3>
          {renderTaskList(todayTasks, "You have no tasks scheduled for today.")}
        </div>

        {/* Upcoming Deadlines */}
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
            <button className="text-xs font-medium text-emerald-400 hover:text-emerald-300">Open Vault</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/30 rounded-xl p-4 cursor-pointer transition-colors">
              <h4 className="text-sm font-medium text-slate-200 mb-2 truncate">System Architecture</h4>
              <p className="text-xs text-slate-500 line-clamp-2">The system follows a local-first service-oriented architecture using SQLite...</p>
              <p className="text-[10px] text-slate-600 mt-3 uppercase tracking-wider">Edited 2h ago</p>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/30 rounded-xl p-4 cursor-pointer transition-colors">
              <h4 className="text-sm font-medium text-slate-200 mb-2 truncate">Meeting: API Specs</h4>
              <p className="text-xs text-slate-500 line-clamp-2">Discussed the endpoints for the logistics module with the backend team...</p>
              <p className="text-[10px] text-slate-600 mt-3 uppercase tracking-wider">Edited Yesterday</p>
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase flex items-center gap-2 mb-6">
            <Activity className="w-4 h-4 text-purple-400" /> Activity Feed
          </h3>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="mt-1">
                 <div className="w-2 h-2 rounded-full bg-blue-400 ring-4 ring-[#1e293b]"></div>
                 <div className="w-0.5 h-full bg-slate-800 ml-[3px] mt-2"></div>
              </div>
              <div className="pb-2">
                <p className="text-sm text-slate-300">You completed <span className="font-semibold text-white">Design Database Schema</span></p>
                <p className="text-xs text-slate-500 mt-1">in Personal OS • 10 minutes ago</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="mt-1">
                 <div className="w-2 h-2 rounded-full bg-emerald-400 ring-4 ring-[#1e293b]"></div>
                 <div className="w-0.5 h-full bg-slate-800 ml-[3px] mt-2"></div>
              </div>
              <div className="pb-2">
                <p className="text-sm text-slate-300">You created a new note <span className="font-semibold text-white">System Architecture</span></p>
                <p className="text-xs text-slate-500 mt-1">in Personal OS • 2 hours ago</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="mt-1">
                 <div className="w-2 h-2 rounded-full bg-purple-400 ring-4 ring-[#1e293b]"></div>
              </div>
              <div className="pb-2">
                <p className="text-sm text-slate-300">You added 3 new tasks to <span className="font-semibold text-white">AI Logistics API</span></p>
                <p className="text-xs text-slate-500 mt-1">Yesterday</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
