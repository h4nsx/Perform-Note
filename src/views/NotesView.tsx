import { useState, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { createLowlight } from 'lowlight';

import { Search, Plus, Hash, FolderKanban, CheckSquare, FileText, Link2, Bold, Italic, List, ListOrdered, Quote, Code, Heading1, Heading2, CheckCircle2, X, ChevronLeft, Save } from 'lucide-react';
import { Note } from '../types';
import { useAppContext } from '../context/AppContext';

const lowlight = createLowlight();

export default function NotesView() {
  const {
    activeNoteId, setActiveNoteId,
    navigateAndOpenProject,
    notes, setNotes,
    tasks,
    projects,
  } = useAppContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [isLinkingProject, setIsLinkingProject] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState('');
  // UX-11: real dirty tracking
  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // UX-02: mobile list panel toggle
  const [showMobileList, setShowMobileList] = useState(false);

  const activeNote = notes.find(n => n.id === activeNoteId) ?? null;

  const updateActiveNote = (updates: Partial<Note>) => {
    if (!activeNoteId) return;
    setNotes(prev => prev.map(n =>
      n.id === activeNoteId ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
    ));
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight,
      Link.configure({ openOnClick: false }),
      CodeBlockLowlight.configure({ lowlight }),
    ],
    content: activeNote?.content || '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[800px] prose-headings:font-bold prose-h1:text-4xl prose-h2:text-3xl prose-h3:text-2xl prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline prose-p:text-slate-300 prose-p:leading-relaxed prose-li:text-slate-300 prose-li:leading-relaxed prose-strong:text-white prose-blockquote:border-l-blue-500 prose-blockquote:bg-blue-500/10 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r prose-code:text-emerald-400 prose-code:bg-emerald-400/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md'
      }
    },
    onUpdate: ({ editor }) => {
      if (!activeNoteId) return;
      // UX-11: mark dirty, debounce save
      setSaveStatus('unsaved');
      setNotes(prev => prev.map(n =>
        n.id === activeNoteId ? { ...n, content: editor.getJSON(), updatedAt: new Date().toISOString() } : n
      ));
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      setSaveStatus('saving');
      saveTimerRef.current = setTimeout(() => setSaveStatus('saved'), 1200);
    }
  });

  useEffect(() => {
    if (editor && activeNote) {
      const currentContent = editor.getJSON();
      if (JSON.stringify(currentContent) !== JSON.stringify(activeNote.content)) {
        editor.commands.setContent(activeNote.content);
      }
    }
    setSaveStatus('saved');
  }, [activeNoteId, editor]);

  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  const activeProject = activeNote?.projectId ? projects.find(p => p.id === activeNote.projectId) : null;
  const linkedTasks = activeNote?.linkedTaskIds ? tasks.filter(t => activeNote.linkedTaskIds?.includes(t.id)) : [];

  const createNote = () => {
    const newNote: Note = {
      id: `n-${Date.now()}`,
      title: '',
      content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '' }] }] },
      projectId: null,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      linkedTaskIds: [],
      linkedResourceIds: []
    };
    setNotes(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    setShowMobileList(false);
  };

  // UX-11: save status label
  const saveLabel = saveStatus === 'saving' ? 'Saving...' : saveStatus === 'unsaved' ? 'Unsaved changes' : 'Saved';
  const saveLabelColor = saveStatus === 'unsaved' ? 'text-amber-400' : 'text-slate-500';

  const noteListPanel = (
    <div className="w-full md:w-72 flex flex-col bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl overflow-hidden shrink-0">
      <div className="p-4 border-b border-slate-800/80 flex flex-col gap-4 bg-slate-900/20">
        <div className="flex items-center justify-between">
          {/* UX-19: Renamed from "Vault" to "Documents" */}
          <h3 className="font-semibold text-white flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-400"/> Documents</h3>
          <button onClick={createNote} className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors" aria-label="Create new note"><Plus className="w-4 h-4"/></button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" placeholder="Search notes..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {filteredNotes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <p className="text-slate-500 text-sm text-center">No notes found.</p>
            {/* UX-20: Empty state CTA */}
            <button onClick={createNote} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition-colors">
              <Plus className="w-3.5 h-3.5"/> New Note
            </button>
          </div>
        )}
        {filteredNotes.map(note => (
          <button key={note.id} onClick={() => { setActiveNoteId(note.id); setShowMobileList(false); }} className={`w-full text-left p-3 rounded-xl transition-all ${activeNoteId === note.id ? 'bg-blue-600/10 border border-blue-500/30' : 'hover:bg-slate-800/50 border border-transparent'}`}>
            <h4 className={`text-sm font-medium truncate mb-1 ${activeNoteId === note.id ? 'text-blue-400' : 'text-slate-200'}`}>{note.title || 'Untitled Note'}</h4>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-semibold text-slate-500">
              <span>{new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}</span>
              {note.tags.length > 0 && <span className="flex items-center gap-0.5"><Hash className="w-3 h-3"/>{note.tags[0]}</span>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="h-full flex gap-6 animate-fade-in pb-20 md:pb-0 overflow-hidden">

      {/* LEFT SIDEBAR: Notes List — hidden on mobile, shown via toggle */}
      {/* UX-02: desktop always visible */}
      <div className="hidden md:flex flex-col w-72 shrink-0 bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl overflow-hidden">
        {noteListPanel}
      </div>

      {/* UX-02: Mobile note list overlay */}
      {showMobileList && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowMobileList(false)} />
          <div className="relative z-50 w-80 max-w-[85vw] h-full bg-[#1e293b] shadow-2xl flex flex-col">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
              <h3 className="font-semibold text-white">Documents</h3>
              <button onClick={() => setShowMobileList(false)} className="p-1.5 text-slate-400 hover:text-white" aria-label="Close list"><X className="w-5 h-5"/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {filteredNotes.map(note => (
                <button key={note.id} onClick={() => { setActiveNoteId(note.id); setShowMobileList(false); }} className={`w-full text-left p-3 rounded-xl transition-all mb-1 ${activeNoteId === note.id ? 'bg-blue-600/10 border border-blue-500/30' : 'hover:bg-slate-800/50 border border-transparent'}`}>
                  <h4 className={`text-sm font-medium truncate mb-1 ${activeNoteId === note.id ? 'text-blue-400' : 'text-slate-200'}`}>{note.title || 'Untitled Note'}</h4>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">{new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MIDDLE: Tiptap Editor */}
      <div className="flex-1 flex flex-col bg-slate-950/50 border border-slate-800/80 rounded-2xl overflow-hidden min-w-0 shadow-inner">
        {activeNote && editor ? (
          <>
            {/* Toolbar */}
            <div className="h-14 border-b border-slate-800/80 px-4 flex items-center justify-between shrink-0 bg-[#1e293b]/90 backdrop-blur z-10">
              <div className="flex items-center gap-1">
                {/* UX-02: Mobile document switcher button */}
                <button onClick={() => setShowMobileList(true)} className="md:hidden p-1.5 rounded hover:bg-slate-700 text-slate-400 mr-2 transition-colors" aria-label="Browse documents">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('heading', { level: 1 }) ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Heading 1"><Heading1 className="w-4 h-4"/></button>
                <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('heading', { level: 2 }) ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Heading 2"><Heading2 className="w-4 h-4"/></button>
                <div className="w-px h-5 bg-slate-700 mx-2"></div>
                <button onClick={() => editor.chain().focus().toggleBold().run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('bold') ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Bold"><Bold className="w-4 h-4"/></button>
                <button onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('italic') ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Italic"><Italic className="w-4 h-4"/></button>
                <div className="w-px h-5 bg-slate-700 mx-2"></div>
                <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('bulletList') ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Bullet list"><List className="w-4 h-4"/></button>
                <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('orderedList') ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Numbered list"><ListOrdered className="w-4 h-4"/></button>
                <button onClick={() => editor.chain().focus().toggleTaskList().run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('taskList') ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Task list"><CheckSquare className="w-4 h-4"/></button>
                <div className="w-px h-5 bg-slate-700 mx-2"></div>
                <button onClick={() => editor.chain().focus().toggleBlockquote().run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('blockquote') ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Blockquote"><Quote className="w-4 h-4"/></button>
                <button onClick={() => editor.chain().focus().toggleCodeBlock().run()} className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${editor.isActive('codeBlock') ? 'bg-slate-700 text-white' : 'text-slate-400'}`} aria-label="Code block"><Code className="w-4 h-4"/></button>
              </div>
              {/* UX-11: Real save status */}
              <div className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider ${saveLabelColor} bg-slate-900/50 px-2 py-1 rounded-full border border-slate-800`}>
                {saveStatus === 'saved' && <Save className="w-3 h-3" />}
                {saveLabel}
              </div>
            </div>

            {/* Editor Canvas */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 lg:p-8 flex justify-center bg-slate-950">
              <div className="w-full max-w-[850px] min-h-[1056px] bg-[#1e293b]/80 border border-slate-700/50 shadow-2xl rounded-sm p-10 lg:p-16 mb-20 transition-all">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={e => {
                    updateActiveNote({ title: e.target.value });
                    setSaveStatus('unsaved');
                    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
                    saveTimerRef.current = setTimeout(() => setSaveStatus('saved'), 1200);
                  }}
                  placeholder="Document Title"
                  className="w-full bg-transparent text-4xl lg:text-5xl font-extrabold text-white mb-8 focus:outline-none placeholder-slate-700 leading-tight border-b border-transparent hover:border-slate-800 focus:border-slate-700 pb-2 transition-colors"
                />
                <EditorContent editor={editor} />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-4 bg-[#1e293b]/20">
            <FileText className="w-12 h-12 text-slate-700" />
            <p>Select a document or create a new one to start writing.</p>
            {/* UX-20: Empty state CTA */}
            <button onClick={createNote} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors shadow-lg shadow-blue-500/20">
              <Plus className="w-4 h-4"/> Create New Note
            </button>
          </div>
        )}
      </div>

      {/* RIGHT SIDEBAR: Context Panel */}
      <div className="w-72 flex flex-col gap-4 shrink-0 hidden lg:flex overflow-y-auto custom-scrollbar pb-4">
        {activeNote ? (
          <>
            {/* Project Info */}
            <div className="bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl p-4 shadow-lg">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2"><FolderKanban className="w-3.5 h-3.5"/> Connected Project</span>
                {activeProject && <button onClick={() => updateActiveNote({ projectId: null })} className="text-slate-500 hover:text-red-400 transition-colors" aria-label="Unlink project"><X className="w-3 h-3"/></button>}
              </h4>
              {activeProject ? (
                <div onClick={() => navigateAndOpenProject(activeProject.id)} className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:border-blue-500/50 transition-colors group">
                  <div className={`w-8 h-8 rounded bg-gradient-to-br ${activeProject.color} flex items-center justify-center`}><FolderKanban className="w-4 h-4 text-white"/></div>
                  <p className="text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors flex-1">{activeProject.name}</p>
                </div>
              ) : isLinkingProject ? (
                <select
                  onChange={e => { if(e.target.value) updateActiveNote({ projectId: e.target.value }); setIsLinkingProject(false); }}
                  onBlur={() => setIsLinkingProject(false)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-2 focus:outline-none cursor-pointer"
                  autoFocus
                >
                  <option value="">Select a project...</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              ) : (
                <div onClick={() => setIsLinkingProject(true)} className="text-sm text-slate-500 italic p-3 border border-dashed border-slate-700/50 rounded-xl text-center cursor-pointer hover:bg-slate-800/50 hover:text-slate-300 transition-colors">
                  + Link to Project
                </div>
              )}
            </div>

            {/* Linked Tasks */}
            <div className="bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl p-4 shadow-lg">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2"><CheckSquare className="w-3.5 h-3.5"/> Linked Tasks</h4>
              <div className="space-y-2">
                {linkedTasks.map(task => (
                  <div key={task.id} className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-2.5 flex items-start justify-between gap-2 group cursor-pointer hover:border-blue-500/30 transition-colors">
                    <div className="flex gap-2 items-start">
                      <CheckCircle2 className={`w-4 h-4 mt-0.5 ${task.completed ? 'text-emerald-400' : 'text-slate-500'}`}/>
                      <div>
                        <p className={`text-xs font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-300'}`}>{task.title}</p>
                        <p className="text-[9px] uppercase tracking-wider text-amber-500/80 mt-1">{task.dateCategory}</p>
                      </div>
                    </div>
                    <button onClick={() => updateActiveNote({ linkedTaskIds: activeNote.linkedTaskIds?.filter(id => id !== task.id) })} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all" aria-label="Unlink task"><X className="w-3 h-3"/></button>
                  </div>
                ))}

                {isAddingTask ? (
                  <div className="bg-slate-900 border border-blue-500/50 rounded-lg p-2 flex items-center gap-2">
                    <input autoFocus type="text" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && newTaskTitle.trim()) {
                          const newTaskId = `t-${Date.now()}`;
                          updateActiveNote({ linkedTaskIds: [...(activeNote.linkedTaskIds || []), newTaskId] });
                          setNewTaskTitle(''); setIsAddingTask(false);
                        }
                        if (e.key === 'Escape') setIsAddingTask(false);
                      }}
                      placeholder="Task title..."
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>
                ) : (
                  <div onClick={() => setIsAddingTask(true)} className="text-xs text-slate-400 font-medium p-2 border border-dashed border-slate-700/50 rounded-lg text-center cursor-pointer hover:bg-slate-800/50 transition-colors flex items-center justify-center gap-1 hover:text-slate-300">
                    <Plus className="w-3 h-3"/> New Task
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            <div className="bg-[#1e293b]/40 border border-slate-800/80 rounded-2xl p-4 shadow-lg">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2"><Hash className="w-3.5 h-3.5"/> Tags</h4>
              <div className="flex flex-wrap gap-2">
                {activeNote.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-slate-800 text-slate-300 text-[10px] font-semibold uppercase tracking-wider rounded border border-slate-700 shadow-sm flex items-center gap-1">
                    {tag}
                    <button onClick={() => updateActiveNote({ tags: activeNote.tags.filter(t => t !== tag) })} className="hover:text-red-400 transition-colors" aria-label={`Remove tag ${tag}`}><X className="w-2.5 h-2.5"/></button>
                  </span>
                ))}
                {isAddingTag ? (
                  <input autoFocus type="text" value={newTag} onChange={e => setNewTag(e.target.value)}
                    onBlur={() => setIsAddingTag(false)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && newTag.trim() && !activeNote.tags.includes(newTag.trim())) {
                        updateActiveNote({ tags: [...activeNote.tags, newTag.trim()] });
                        setNewTag(''); setIsAddingTag(false);
                      }
                      if (e.key === 'Escape') setIsAddingTag(false);
                    }}
                    className="w-20 bg-slate-900 border border-blue-500/50 text-slate-300 text-[10px] rounded px-2 py-1 focus:outline-none"
                  />
                ) : (
                  <button onClick={() => setIsAddingTag(true)} className="px-2 py-1 bg-slate-900/50 text-slate-500 hover:text-slate-300 text-[10px] font-semibold uppercase tracking-wider rounded border border-dashed border-slate-700 transition-colors shadow-sm" aria-label="Add tag">+ Add Tag</button>
                )}
              </div>
            </div>

            {/* Metadata */}
            <div className="text-center mt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">Created: {new Date(activeNote.createdAt).toLocaleDateString()}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mt-0.5">ID: {activeNote.id}</p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-600 text-sm gap-3">
            <Link2 className="w-8 h-8 text-slate-700" />
            <p>No context available</p>
          </div>
        )}
      </div>
    </div>
  );
}
