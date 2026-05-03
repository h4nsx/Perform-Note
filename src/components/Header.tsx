import { Bell } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const NAV_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  inbox: 'Inbox',
  tasks: 'Tasks',
  notes: 'Notes',
  projects: 'Projects',
  vault: 'Resource Vault',
};

export default function Header({ title }: { title: string }) {
  const { setIsSearchOpen, inboxItems } = useAppContext();
  const unread = inboxItems.length;
  const label = NAV_LABELS[title] ?? title.replace('-', ' ');

  return (
    <header className="h-16 border-b border-slate-800/50 flex items-center justify-between px-4 md:px-8 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-10 w-full">
      <h2 className="text-lg font-semibold capitalize flex items-center gap-2 truncate">
        {label}
      </h2>
      <div className="flex items-center gap-2 md:gap-4">
        {/* Global search trigger */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="hidden sm:flex items-center gap-3 bg-slate-900/50 border border-slate-700/50 rounded-full pl-3 pr-4 py-1.5 text-sm text-slate-500 hover:border-blue-500/50 hover:text-slate-400 transition-all w-56 md:w-72"
          aria-label="Open search (Ctrl+P)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <span className="flex-1 text-left truncate">Search anything...</span>
          <kbd className="hidden md:block shrink-0 text-[10px] font-mono font-bold bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded">
            Ctrl+P
          </kbd>
        </button>

        {/* Notifications */}
        <button
          className="w-9 h-9 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-400 transition-colors relative"
          aria-label={`Notifications${unread > 0 ? ` (${unread} unread inbox items)` : ''}`}
        >
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-[#0f172a]" />
          )}
        </button>
      </div>
    </header>
  );
}
