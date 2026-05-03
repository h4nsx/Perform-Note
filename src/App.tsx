import { useState } from 'react';
import { Settings } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './views/DashboardView';
import InboxView from './views/InboxView';
import TasksView from './views/TasksView';
import NotesView from './views/NotesView';
import ProjectsView from './views/ProjectsView';
import ResourcesView from './views/ResourcesView';
import { InboxItem } from './types';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inboxItems, setInboxItems] = useState<InboxItem[]>([
    { id: 1, text: "Random thought on Rust...", date: "2 hours ago", type: 'idea' },
    { id: 2, text: "Resource: GitHub Repo", date: "4 hours ago", type: 'link' },
    { id: 3, text: "Need to review PR #124", date: "Yesterday", type: 'task' }
  ]);

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-blue-500/30 overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} inboxCount={inboxItems.length} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-gradient-to-br from-[#0f172a] to-[#0b1120] relative w-full overflow-hidden">
        <Header title={activeTab} />
        
        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'inbox' && <InboxView items={inboxItems} setItems={setInboxItems} />}
          {activeTab === 'tasks' && <TasksView />}
          {activeTab === 'notes' && <NotesView />}
          {activeTab === 'projects' && <ProjectsView />}
          {activeTab === 'vault' && <ResourcesView />}
          
          {activeTab !== 'dashboard' && activeTab !== 'inbox' && activeTab !== 'tasks' && activeTab !== 'notes' && activeTab !== 'projects' && activeTab !== 'vault' && (
            <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-800/50 rounded-2xl bg-slate-900/20 mx-auto max-w-4xl mt-10">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
                <Settings className="w-6 h-6 animate-spin-slow" />
              </div>
              <p className="text-slate-400 text-lg text-center">The <span className="text-white capitalize">{activeTab}</span> module is under construction.</p>
              <p className="text-slate-500 text-sm mt-2 text-center px-4">Check the Implementation Plan for next steps.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
