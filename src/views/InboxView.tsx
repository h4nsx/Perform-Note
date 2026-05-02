import { useState } from 'react';
import { Inbox, Trash2, ArrowRight, FolderKanban, CheckSquare, FileText, Lightbulb, Link2, MoreVertical, Archive } from 'lucide-react';
import { InboxItem } from '../types';

interface InboxViewProps {
  items: InboxItem[];
  setItems: (items: InboxItem[]) => void;
}

export default function InboxView({ items, setItems }: InboxViewProps) {
  const [inputText, setInputText] = useState("");
  const [selectedType, setSelectedType] = useState<InboxItem['type']>('idea');
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

  const handleQuickAdd = () => {
    if (!inputText.trim()) return;
    const newItem: InboxItem = {
      id: Date.now(),
      text: inputText.trim(),
      date: "Just now",
      type: selectedType
    };
    setItems([newItem, ...items]);
    setInputText("");
  };

  const deleteItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const getIconForType = (type?: string) => {
    switch (type) {
      case 'task': return <CheckSquare className="w-4 h-4 text-blue-400" />;
      case 'note': return <FileText className="w-4 h-4 text-emerald-400" />;
      case 'idea': return <Lightbulb className="w-4 h-4 text-amber-400" />;
      case 'link': return <Link2 className="w-4 h-4 text-purple-400" />;
      default: return <Inbox className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col animate-fade-in pb-20 md:pb-0" onClick={() => setActiveDropdown(null)}>
      <div className="mb-8 shrink-0">
        <h3 className="text-2xl font-semibold text-white mb-1">Inbox</h3>
        <p className="text-slate-400 text-sm md:text-base">Quickly capture thoughts, tasks, and resources. Process them later.</p>
      </div>

      {/* Quick Add Area */}
      <div className="bg-[#1e293b]/60 border border-slate-800/80 rounded-2xl p-4 shadow-lg mb-8 shrink-0" onClick={e => e.stopPropagation()}>
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleQuickAdd();
            }
          }}
          placeholder="What's on your mind? (No required structure, just type)"
          className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors resize-none mb-4"
          rows={3}
        />
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-2">Capture As:</span>
            {(['idea', 'task', 'note', 'link'] as const).map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedType === type ? 'bg-slate-700 text-white border border-slate-600' : 'bg-slate-800/50 text-slate-400 border border-transparent hover:bg-slate-800'}`}
              >
                {getIconForType(type)}
                <span className="capitalize">{type}</span>
              </button>
            ))}
          </div>
          <button 
            onClick={handleQuickAdd}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-500/20"
          >
            Add to Inbox
          </button>
        </div>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-slate-800/50 rounded-2xl bg-slate-900/20">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-500">
              <Inbox className="w-8 h-8" />
            </div>
            <p className="text-slate-400 font-medium">Your inbox is empty!</p>
            <p className="text-slate-500 text-sm mt-1">Capture some ideas above.</p>
          </div>
        ) : (
          items.map(item => (
            <div key={item.id} className="bg-slate-900/80 border border-slate-700/50 hover:border-slate-600 rounded-xl p-5 transition-all group shadow-lg flex items-start gap-4">
              <div className="mt-1">
                {getIconForType(item.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-slate-200 whitespace-pre-wrap text-sm leading-relaxed mb-3">{item.text}</p>
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <span className="bg-slate-800 px-2 py-0.5 rounded">{item.date}</span>
                </div>
              </div>

              {/* Action Menu (Process Later) */}
              <div className="relative">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveDropdown(activeDropdown === item.id ? null : item.id);
                  }}
                  className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                
                {activeDropdown === item.id && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-10 py-1 overflow-hidden animate-fade-in" onClick={e => e.stopPropagation()}>
                    <div className="px-3 py-2 border-b border-slate-700/50">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Process Item</p>
                    </div>
                    
                    {item.type === 'link' ? (
                      <>
                        <button className="w-full text-left px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 transition-colors">
                          <Link2 className="w-3.5 h-3.5 text-blue-400" /> Convert to Resource
                        </button>
                        <button className="w-full text-left px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 transition-colors">
                          <FileText className="w-3.5 h-3.5 text-emerald-400" /> Convert to Note
                        </button>
                        <button className="w-full text-left px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 transition-colors">
                          <CheckSquare className="w-3.5 h-3.5 text-purple-400" /> Convert to Task
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="w-full text-left px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 transition-colors">
                          <CheckSquare className="w-3.5 h-3.5 text-blue-400" /> Convert to Task
                        </button>
                        
                        <button className="w-full text-left px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 transition-colors">
                          <FileText className="w-3.5 h-3.5 text-emerald-400" /> Convert to Note
                        </button>
                        
                        <div className="relative group/submenu">
                          <button className="w-full text-left px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white flex items-center justify-between transition-colors">
                            <div className="flex items-center gap-2">
                              <FolderKanban className="w-3.5 h-3.5 text-purple-400" /> Assign Project
                            </div>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </>
                    )}

                    <div className="border-t border-slate-700/50 mt-1 pt-1">
                      <button className="w-full text-left px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 transition-colors">
                        <Archive className="w-3.5 h-3.5 text-amber-400" /> Archive
                      </button>
                      <button 
                        onClick={() => deleteItem(item.id)}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
