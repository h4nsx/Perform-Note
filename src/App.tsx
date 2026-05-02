import { useState } from 'react';
import { 
  LayoutDashboard, 
  Inbox, 
  CheckSquare, 
  FolderKanban, 
  BookOpen, 
  Database,
  Settings,
  Search,
  Bell,
  Play
} from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-blue-500/30 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1e293b] border-r border-slate-800/80 flex flex-col shadow-2xl z-10 relative">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              Personal OS
            </h1>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pb-4">
          <div className="text-xs font-semibold text-slate-500 mb-3 px-3 mt-4 tracking-wider uppercase">Menu</div>
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={LayoutDashboard} label="Dashboard" />
          <NavItem active={activeTab === 'inbox'} onClick={() => setActiveTab('inbox')} icon={Inbox} label="Inbox" badge="3" />
          <NavItem active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} icon={CheckSquare} label="Tasks" />
          <NavItem active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon={FolderKanban} label="Projects" />
          
          <div className="text-xs font-semibold text-slate-500 mb-3 px-3 mt-8 tracking-wider uppercase">Knowledge</div>
          <NavItem active={activeTab === 'notes'} onClick={() => setActiveTab('notes')} icon={BookOpen} label="Notes" />
          <NavItem active={activeTab === 'vault'} onClick={() => setActiveTab('vault')} icon={Database} label="Resource Vault" />
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <button className="flex items-center w-full px-4 py-2.5 text-sm text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-xl transition-all">
            <Settings className="w-4 h-4 mr-3" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-gradient-to-br from-[#0f172a] to-[#0b1120] relative">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/50 flex items-center justify-between px-8 bg-[#0f172a]/50 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-lg font-semibold capitalize flex items-center gap-2">
            {activeTab.replace('-', ' ')}
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search anything... (Ctrl+K)" 
                className="w-64 bg-slate-900/50 border border-slate-700/50 rounded-full pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:bg-slate-900 transition-all placeholder-slate-500"
              />
            </div>
            <button className="w-9 h-9 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-400 transition-colors relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2.5 w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
            </button>
          </div>
        </header>
        
        {/* Scrollable Area */}
        <div className="flex-1 overflow-auto p-8 custom-scrollbar">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab !== 'dashboard' && (
            <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-800/50 rounded-2xl bg-slate-900/20">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
                <Settings className="w-6 h-6 animate-spin-slow" />
              </div>
              <p className="text-slate-400 text-lg">The <span className="text-white capitalize">{activeTab}</span> module is under construction.</p>
              <p className="text-slate-500 text-sm mt-2">Check the Implementation Plan for next steps.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Reusable Components
function NavItem({ active, label, onClick, icon: Icon, badge }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group ${
        active 
          ? 'bg-blue-500/15 text-blue-400 shadow-sm' 
          : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
        <span className="font-medium text-sm">{label}</span>
      </div>
      {badge && (
        <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </button>
  );
}

function DashboardView() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      
      {/* Welcome Section */}
      <div className="mb-8">
        <h3 className="text-2xl font-semibold text-white mb-1">Good morning, Developer.</h3>
        <p className="text-slate-400">You have 3 tasks due today and 1 active timer.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Active Focus Widget */}
        <div className="col-span-2 bg-gradient-to-br from-[#1e293b] to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
          
          <h3 className="text-slate-400 text-xs font-bold mb-6 tracking-widest uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Active Focus
          </h3>
          
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-3xl font-bold text-white mb-2 group-hover:text-emerald-50 transition-colors">Personal OS Dashboard</p>
              <p className="text-emerald-400/80 text-sm font-medium">Phase 2 • React + Tailwind</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-4xl font-light text-white tabular-nums">25:00</div>
                <div className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Remaining</div>
              </div>
              <button className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 flex items-center justify-center shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95">
                <Play className="w-6 h-6 ml-1" fill="currentColor" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Capture Widget */}
        <div className="bg-[#1e293b]/80 border border-slate-800 rounded-2xl p-6 shadow-lg flex flex-col">
          <h3 className="text-slate-400 text-xs font-bold mb-4 tracking-widest uppercase">Quick Capture</h3>
          <div className="flex-1 flex flex-col justify-end">
            <textarea 
              rows={3}
              placeholder="Jot something down..." 
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder-slate-600 resize-none mb-3"
            />
            <button className="w-full py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-sm font-medium rounded-lg transition-colors">
              Save to Inbox
            </button>
          </div>
        </div>

        {/* Projects Overview */}
        <div className="col-span-3 bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-6 mt-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-slate-400 text-xs font-bold tracking-widest uppercase">Active Projects</h3>
            <button className="text-xs text-blue-400 hover:text-blue-300 font-medium">View All</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ProjectCard title="Personal OS" tasks="12/24" progress={50} color="from-blue-500 to-indigo-500" />
            <ProjectCard title="AI Logistics API" tasks="3/10" progress={30} color="from-emerald-500 to-teal-500" />
            <ProjectCard title="Writing Vault" tasks="8/8" progress={100} color="from-purple-500 to-pink-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ title, tasks, progress, color }: any) {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors cursor-pointer group">
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} mb-4 flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity`}>
        <FolderKanban className="w-5 h-5 text-white" />
      </div>
      <h4 className="text-white font-medium mb-1">{title}</h4>
      <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
        <span>{tasks} tasks</span>
        <span>{progress}%</span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full bg-gradient-to-r ${color}`} style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
}

export default App;
