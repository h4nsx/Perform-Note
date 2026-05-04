import { useState } from 'react';
import { Search, Plus, FolderKanban, CheckSquare, FileText, Link2, ExternalLink, Globe, File as FileIcon, Tag as TagIcon, LayoutGrid, X, ArrowRight } from 'lucide-react';
import { Resource } from '../types';
import { mockProjects } from '../data/mockData';
import { useAppContext } from '../context/AppContext';

export default function ResourcesView() {
  const { activeResourceId, setActiveResourceId, navigateAndOpenProject, resources, setResources, tasks, notes, projects } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<'all' | 'url' | 'pdf'>('all');
  // UX-21: by-project filter
  const [filterProjectId, setFilterProjectId] = useState<string | null>(null);
  // UX-09: inline add resource form
  const [isAddingResource, setIsAddingResource] = useState(false);
  const [newResourceUrl, setNewResourceUrl] = useState('');
  // Right panel states
  const [isLinkingProject, setIsLinkingProject] = useState(false);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState("");

  const activeResource = resources.find(r => r.id === activeResourceId);

  const filteredResources = resources.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.domain?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || r.type === filterType;
    // UX-21: project filter
    const matchesProject = filterProjectId === null || r.projectId === filterProjectId;
    return matchesSearch && matchesType && matchesProject;
  });

  const updateActiveResource = (updates: Partial<Resource>) => {
    if (!activeResourceId) return;
    setResources(prev => prev.map(r =>
      r.id === activeResourceId ? { ...r, ...updates } : r
    ));
  };

  // UX-09: inline add resource (replaces prompt())
  const handleAddResource = () => {
    if (!newResourceUrl.trim()) { setIsAddingResource(false); return; }
    const url = newResourceUrl.trim();
    let type: 'url' | 'pdf' = 'url';
    if (url.toLowerCase().endsWith('.pdf')) type = 'pdf';
    let domain = '';
    try { if (type === 'url') domain = new URL(url).hostname.replace('www.', ''); } catch { domain = 'local file'; }
    const newResource: Resource = {
      id: `r-${Date.now()}`,
      type,
      title: type === 'url' ? (domain || url) : url.split('/').pop() || 'Document',
      link: url,
      domain,
      projectId: null,
      tags: [],
      createdAt: new Date().toISOString(),
      linkedTaskIds: []
    };
    setResources(prev => [newResource, ...prev]);
    setActiveResourceId(newResource.id);
    setNewResourceUrl('');
    setIsAddingResource(false);
  };

  // L-12: derive from context state, not stale mock imports
  const activeProject = activeResource?.projectId ? projects.find(p => p.id === activeResource.projectId) : null;
  const linkedTasks = activeResource?.linkedTaskIds ? tasks.filter(t => activeResource.linkedTaskIds?.includes(t.id)) : [];
  const linkedNotes = activeResource?.linkedNoteIds ? notes.filter(n => activeResource.linkedNoteIds?.includes(n.id)) : [];

  return (
    <div className="h-full flex gap-6 animate-fade-in pb-20 md:pb-0 overflow-hidden">
      
      {/* LEFT SIDEBAR: Filters & Types */}
      <div className="w-64 flex flex-col bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl overflow-hidden shrink-0 hidden md:flex">
        <div className="p-4 border-b border-slate-800/80 flex flex-col gap-4 bg-slate-900/20">
           <h3 className="font-semibold text-white flex items-center gap-2"><Link2 className="w-4 h-4 text-purple-400"/> Resource Vault</h3>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-6">
          {/* Types */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 px-2">Types</h4>
            <div className="space-y-1">
              <button onClick={() => setFilterType('all')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${filterType === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}><LayoutGrid className="w-4 h-4"/> All Resources</button>
              <button onClick={() => setFilterType('url')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${filterType === 'url' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}><Globe className="w-4 h-4"/> URLs & Links</button>
              <button onClick={() => setFilterType('pdf')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${filterType === 'pdf' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}><FileIcon className="w-4 h-4"/> PDFs & Docs</button>
            </div>
          </div>
          
          {/* UX-21: By Project filter — now functional */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 px-2">By Project</h4>
            <div className="space-y-1">
              <button onClick={() => setFilterProjectId(null)} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 ${filterProjectId === null ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50'}`}>
                <LayoutGrid className="w-3.5 h-3.5"/> All Projects
              </button>
              {mockProjects.map(p => (
                <button key={p.id} onClick={() => setFilterProjectId(filterProjectId === p.id ? null : p.id)} className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 transition-colors flex items-center gap-2 ${filterProjectId === p.id ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50 hover:text-slate-200'}`}>
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${p.color}`}></div> {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE: Resource List / Grid */}
      <div className="flex-1 flex flex-col bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl overflow-hidden min-w-0 shadow-inner">
         <div className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between shrink-0 bg-[#1e293b]/90 backdrop-blur z-10">
           <div className="relative w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
             <input type="text" placeholder="Search resources..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors" />
           </div>
           {/* UX-09: inline add resource — button toggles form */}
           <button onClick={() => setIsAddingResource(v => !v)} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-lg shadow-purple-500/20" aria-label="Add resource">
             <Plus className="w-4 h-4"/> Add Resource
           </button>
         </div>
         {/* UX-09: Inline URL input form */}
         {isAddingResource && (
           <div className="px-6 py-3 border-b border-slate-800/80 bg-slate-900/50 flex items-center gap-3 animate-fade-in">
             <input
               autoFocus
               type="text"
               value={newResourceUrl}
               onChange={e => setNewResourceUrl(e.target.value)}
               onKeyDown={e => {
                 if (e.key === 'Enter') handleAddResource();
                 if (e.key === 'Escape') { setIsAddingResource(false); setNewResourceUrl(''); }
               }}
               placeholder="Paste a URL or file path..."
               className="flex-1 bg-slate-800 border border-purple-500/50 text-white text-sm rounded-xl px-4 py-2 focus:outline-none"
             />
             <button onClick={handleAddResource} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-xl transition-colors">Add</button>
             <button onClick={() => { setIsAddingResource(false); setNewResourceUrl(''); }} className="p-2 text-slate-400 hover:text-red-400 transition-colors" aria-label="Cancel"><X className="w-4 h-4"/></button>
           </div>
         )}
         
         <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
               {filteredResources.map(resource => (
                 <div 
                   key={resource.id} 
                   onClick={() => setActiveResourceId(resource.id)}
                   className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-3 group ${activeResourceId === resource.id ? 'bg-slate-800/80 border-purple-500/50 shadow-md' : 'bg-slate-900/40 border-slate-700/50 hover:bg-slate-800/50 hover:border-slate-600'}`}
                 >
                   <div className="flex items-start gap-3">
                     <div className={`p-2.5 rounded-lg shrink-0 ${resource.type === 'pdf' ? 'bg-rose-500/10 text-rose-400' : 'bg-blue-500/10 text-blue-400'}`}>
                       {resource.type === 'pdf' ? <FileIcon className="w-5 h-5"/> : <Globe className="w-5 h-5"/>}
                     </div>
                     <div className="min-w-0">
                       <h4 className={`font-semibold truncate mb-1 transition-colors ${activeResourceId === resource.id ? 'text-purple-400' : 'text-slate-200 group-hover:text-purple-300'}`}>{resource.title}</h4>
                       <p className="text-xs text-slate-500 truncate">{resource.domain || resource.link}</p>
                     </div>
                   </div>
                   
                   <div className="mt-auto flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-600 pt-3 border-t border-slate-800/50">
                     <span>{new Date(resource.createdAt).toLocaleDateString()}</span>
                     <div className="flex gap-2">
                       {resource.projectId && <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">1 Proj</span>}
                       {(resource.linkedNoteIds?.length || 0) > 0 && <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{resource.linkedNoteIds?.length} Note</span>}
                       {(resource.linkedTaskIds?.length || 0) > 0 && <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{resource.linkedTaskIds?.length} Task</span>}
                     </div>
                   </div>
                 </div>
               ))}
            </div>
            {filteredResources.length === 0 && (
              <div className="text-center py-20 text-slate-500">
                <Link2 className="w-12 h-12 mx-auto mb-4 text-slate-700" />
                <p className="mb-3">No resources found.</p>
                {/* UX-20: Empty state CTA */}
                <button onClick={() => setIsAddingResource(true)} className="flex items-center gap-2 mx-auto px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-xl transition-colors">
                  <Plus className="w-4 h-4"/> Add Resource
                </button>
              </div>
            )}
         </div>
      </div>

      {/* RIGHT SIDEBAR: Preview & Context */}
      <div className="w-80 flex flex-col bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl overflow-hidden shrink-0 hidden lg:flex">
         {activeResource ? (
           <>
             {/* PREVIEW AREA */}
             <div className="h-64 bg-slate-950 border-b border-slate-800/80 shrink-0 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5"></div>
               
               {activeResource.type === 'url' ? (
                 <>
                   <Globe className="w-16 h-16 text-blue-500/50 mb-4 drop-shadow-lg" />
                   <h3 className="font-bold text-white text-lg line-clamp-2 mb-2 relative z-10">{activeResource.title}</h3>
                   <p className="text-sm text-slate-400 truncate w-full relative z-10">{activeResource.domain}</p>
                   <a href={activeResource.link} target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors relative z-10 shadow-lg shadow-blue-500/20">
                     Open URL <ExternalLink className="w-4 h-4"/>
                   </a>
                 </>
               ) : (
                 <>
                   <FileIcon className="w-16 h-16 text-rose-500/50 mb-4 drop-shadow-lg" />
                   <h3 className="font-bold text-white text-lg line-clamp-2 mb-2 relative z-10">{activeResource.title}</h3>
                   <p className="text-sm text-slate-400 truncate w-full relative z-10">Local PDF Document</p>
                   <button className="mt-4 flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors relative z-10 shadow-lg shadow-rose-500/20">
                     Open PDF Viewer
                   </button>
                 </>
               )}
             </div>
             
             {/* CONTEXT & METADATA */}
             <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
               
               {/* Project Info */}
               <div>
                 <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center justify-between">
                   <span className="flex items-center gap-2"><FolderKanban className="w-3.5 h-3.5"/> Connected Project</span>
                   {activeProject && <button onClick={() => updateActiveResource({ projectId: null })} className="text-slate-500 hover:text-red-400 transition-colors"><X className="w-3 h-3"/></button>}
                 </h4>
                 {activeProject ? (
                   <div onClick={() => navigateAndOpenProject(activeProject.id)} className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:border-blue-500/50 transition-colors group">
                     <div className={`w-8 h-8 rounded bg-gradient-to-br ${activeProject.color} flex items-center justify-center`}><FolderKanban className="w-4 h-4 text-white"/></div>
                     <div className="flex-1">
                       <p className="text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors">{activeProject.name}</p>
                     </div>
                     <ArrowRight className="w-4 h-4 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"/>
                   </div>
                 ) : isLinkingProject ? (
                   <select 
                     onChange={(e) => {
                       if(e.target.value) updateActiveResource({ projectId: e.target.value });
                       setIsLinkingProject(false);
                     }}
                     onBlur={() => setIsLinkingProject(false)}
                     className="w-full bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-2 focus:outline-none cursor-pointer"
                     autoFocus
                   >
                     <option value="">Select a project...</option>
                     {mockProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                   </select>
                 ) : (
                   <div onClick={() => setIsLinkingProject(true)} className="text-sm text-slate-500 italic p-3 border border-dashed border-slate-700/50 rounded-xl text-center cursor-pointer hover:bg-slate-800/50 hover:text-slate-300 transition-colors">
                      + Link to Project
                   </div>
                 )}
               </div>

               {/* Backlinks */}
               <div>
                 <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2"><Link2 className="w-3.5 h-3.5"/> References & Backlinks</h4>
                 <div className="space-y-2">
                   {linkedNotes.map(note => (
                     <div key={note.id} className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-2.5 flex items-start gap-2 group cursor-pointer hover:border-emerald-500/30 transition-colors">
                        <FileText className="w-4 h-4 mt-0.5 text-emerald-500"/>
                        <div>
                          <p className="text-xs font-medium text-slate-300">Note: {note.title}</p>
                        </div>
                     </div>
                   ))}
                   {linkedTasks.map(task => (
                     <div key={task.id} className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-2.5 flex items-start gap-2 group cursor-pointer hover:border-blue-500/30 transition-colors">
                        <CheckSquare className="w-4 h-4 mt-0.5 text-blue-500"/>
                        <div>
                          <p className="text-xs font-medium text-slate-300">Task: {task.title}</p>
                        </div>
                     </div>
                   ))}
                   {linkedNotes.length === 0 && linkedTasks.length === 0 && (
                     <p className="text-xs text-slate-500 italic p-2 text-center">No backlinks found.</p>
                   )}
                 </div>
               </div>

               {/* Tags */}
               <div>
                 <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2"><TagIcon className="w-3.5 h-3.5"/> Tags</h4>
                 <div className="flex flex-wrap gap-2">
                   {activeResource.tags.map(tag => (
                     <span key={tag} className="px-2 py-1 bg-slate-800 text-slate-300 text-[10px] font-semibold uppercase tracking-wider rounded border border-slate-700 shadow-sm flex items-center gap-1">
                       {tag} <button onClick={() => updateActiveResource({ tags: activeResource.tags.filter(t => t !== tag) })} className="hover:text-red-400 transition-colors"><X className="w-2.5 h-2.5"/></button>
                     </span>
                   ))}
                   {isAddingTag ? (
                     <input autoFocus type="text" value={newTag} onChange={e => setNewTag(e.target.value)} onBlur={() => setIsAddingTag(false)} onKeyDown={e => { if(e.key === 'Enter' && newTag.trim() && !activeResource.tags.includes(newTag.trim())) { updateActiveResource({ tags: [...activeResource.tags, newTag.trim()] }); setNewTag(""); setIsAddingTag(false); } if(e.key === 'Escape') setIsAddingTag(false); }} className="w-20 bg-slate-900 border border-blue-500/50 text-slate-300 text-[10px] rounded px-2 py-1 focus:outline-none" />
                   ) : (
                     <button onClick={() => setIsAddingTag(true)} className="px-2 py-1 bg-slate-900/50 text-slate-500 hover:text-slate-300 text-[10px] font-semibold uppercase tracking-wider rounded border border-dashed border-slate-700 transition-colors shadow-sm">+ Add Tag</button>
                   )}
                 </div>
               </div>

             </div>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-6 text-center">
             <Link2 className="w-12 h-12 mb-4 text-slate-700" />
             <p className="text-sm">Select a resource to view details and context.</p>
           </div>
         )}
      </div>

    </div>
  );
}
