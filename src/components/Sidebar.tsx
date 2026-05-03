import { 
  LayoutDashboard, Inbox, CheckSquare, FolderKanban, BookOpen, Database, Settings, Menu, X
} from 'lucide-react';
import { useState } from 'react';
import { useAppContext } from '../context/AppContext';

interface SidebarProps {
  inboxCount: number;
}

export default function Sidebar({ inboxCount }: SidebarProps) {
  const { activeTab, setActiveTab } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);

  const NavItem = ({ id, icon: Icon, label, badge }: { id: string; icon: any; label: string; badge?: number }) => {
    const active = activeTab === id;
    return (
      <button
        onClick={() => { setActiveTab(id); setIsOpen(false); }}
        aria-label={label}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group ${
          active ? 'bg-blue-500/15 text-blue-400 shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
          <span className="font-medium text-sm">{label}</span>
        </div>
        {badge !== undefined && badge > 0 && (
          <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-full">{badge}</span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button 
        className="md:hidden fixed bottom-6 right-6 z-50 w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center shadow-2xl text-white"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar overlay for mobile */}
      {isOpen && <div className="md:hidden fixed inset-0 bg-slate-900/80 z-30 backdrop-blur-sm" onClick={() => setIsOpen(false)} />}

      <aside className={`${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static inset-y-0 left-0 w-64 bg-[#1e293b] border-r border-slate-800/80 flex flex-col shadow-2xl z-40 transition-transform duration-300 ease-in-out`}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Personal OS</h1>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pb-4 custom-scrollbar">
          <div className="text-xs font-semibold text-slate-500 mb-3 px-3 mt-4 tracking-wider uppercase">Menu</div>
          <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem id="inbox" icon={Inbox} label="Inbox" badge={inboxCount} />
          <NavItem id="tasks" icon={CheckSquare} label="Tasks" />
          <NavItem id="projects" icon={FolderKanban} label="Projects" />
          
          <div className="text-xs font-semibold text-slate-500 mb-3 px-3 mt-8 tracking-wider uppercase">Knowledge</div>
          <NavItem id="notes" icon={BookOpen} label="Notes" />
          {/* UX-03: Canonical name is "Resource Vault" */}
          <NavItem id="vault" icon={Database} label="Resource Vault" />
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <button
            className="flex items-center w-full px-4 py-2.5 text-sm text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-xl transition-all"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4 mr-3" /> Settings
          </button>
        </div>
      </aside>
    </>
  );
}
