import { Search, Bell } from 'lucide-react';

export default function Header({ title }: { title: string }) {
  return (
    <header className="h-16 border-b border-slate-800/50 flex items-center justify-between px-4 md:px-8 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-10 w-full">
      <h2 className="text-lg font-semibold capitalize flex items-center gap-2 truncate">
        {title.replace('-', ' ')}
      </h2>
      <div className="flex items-center gap-2 md:gap-4">
        <div className="relative hidden sm:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search anything... (Ctrl+K)" 
            className="w-48 md:w-64 bg-slate-900/50 border border-slate-700/50 rounded-full pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:bg-slate-900 transition-all placeholder-slate-500"
          />
        </div>
        <button className="w-9 h-9 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-400 transition-colors relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2.5 w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
        </button>
      </div>
    </header>
  );
}
