import { useEffect, useRef, useState } from 'react';
import { Search, FileText, CheckSquare, FolderKanban, Link2, ArrowRight, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function CommandPalette() {
  const {
    isSearchOpen, setIsSearchOpen,
    globalSearchQuery, setGlobalSearchQuery,
    notes, tasks, projects, resources,
    navigateAndOpenNote, navigateAndOpenProject, navigateAndOpenResource, setActiveTab,
  } = useAppContext();

  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Open with Ctrl+P
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsSearchOpen(true);
        setGlobalSearchQuery('');
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setIsSearchOpen, setGlobalSearchQuery]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    }
  }, [isSearchOpen]);

  const q = globalSearchQuery.toLowerCase().trim();

  const results = q === '' ? [] : [
    ...notes
      .filter(n => n.title.toLowerCase().includes(q) || n.tags.some(t => t.toLowerCase().includes(q)))
      .slice(0, 4)
      .map(n => ({
        id: n.id,
        label: n.title || 'Untitled Note',
        subtitle: n.tags.length > 0 ? `#${n.tags.join(' #')}` : 'Note',
        icon: <FileText className="w-4 h-4 text-emerald-400" />,
        action: () => { navigateAndOpenNote(n.id); setIsSearchOpen(false); },
      })),
    ...tasks
      .filter(t => t.title.toLowerCase().includes(q))
      .slice(0, 4)
      .map(t => ({
        id: t.id,
        label: t.title,
        subtitle: t.status.replace('-', ' ') + (t.completed ? ' · Done' : ''),
        icon: <CheckSquare className="w-4 h-4 text-blue-400" />,
        action: () => { setActiveTab('tasks'); setIsSearchOpen(false); },
      })),
    ...projects
      .filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
      .slice(0, 3)
      .map(p => ({
        id: p.id,
        label: p.name,
        subtitle: p.description,
        icon: <FolderKanban className="w-4 h-4 text-purple-400" />,
        action: () => { navigateAndOpenProject(p.id); setIsSearchOpen(false); },
      })),
    ...resources
      .filter(r => r.title.toLowerCase().includes(q) || r.domain?.toLowerCase().includes(q))
      .slice(0, 3)
      .map(r => ({
        id: r.id,
        label: r.title,
        subtitle: r.domain || r.link,
        icon: <Link2 className="w-4 h-4 text-amber-400" />,
        action: () => { navigateAndOpenResource(r.id); setIsSearchOpen(false); },
      })),
  ];

  useEffect(() => {
    setSelectedIndex(0);
  }, [globalSearchQuery]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      results[selectedIndex].action();
    }
  };

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4"
      onClick={() => setIsSearchOpen(false)}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" />

      {/* Palette */}
      <div
        className="relative w-full max-w-2xl bg-[#1e293b] border border-slate-700/80 rounded-2xl shadow-2xl shadow-slate-950/60 overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-slate-800/80">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={globalSearchQuery}
            onChange={e => setGlobalSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search notes, tasks, projects, resources..."
            className="flex-1 bg-transparent text-white text-base placeholder-slate-500 focus:outline-none"
          />
          <div className="flex items-center gap-2 shrink-0">
            <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-[10px] font-mono text-slate-400">ESC</kbd>
            <button
              onClick={() => setIsSearchOpen(false)}
              className="p-1 text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results */}
        {q !== '' && (
          <div className="max-h-96 overflow-y-auto">
            {results.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                No results for <span className="text-white font-medium">"{globalSearchQuery}"</span>
              </div>
            ) : (
              <ul className="p-2">
                {results.map((result, i) => (
                  <li key={result.id}>
                    <button
                      onClick={result.action}
                      onMouseEnter={() => setSelectedIndex(i)}
                      className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-colors text-left ${
                        selectedIndex === i ? 'bg-slate-800/80 text-white' : 'text-slate-300 hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-900/80 flex items-center justify-center shrink-0">
                        {result.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{result.label}</p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{result.subtitle}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-600 shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Footer hint */}
        <div className="border-t border-slate-800/80 px-5 py-2.5 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
          <span><kbd className="font-mono normal-case tracking-normal">↑↓</kbd> Navigate</span>
          <span><kbd className="font-mono normal-case tracking-normal">Enter</kbd> Open</span>
          <span><kbd className="font-mono normal-case tracking-normal">Ctrl+P</kbd> Toggle</span>
        </div>
      </div>
    </div>
  );
}
