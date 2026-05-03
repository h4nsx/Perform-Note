import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { mockProjects, mockTasks, mockNotes, mockResources } from '../data/mockData';
import { Project, Task, Note, Resource, InboxItem } from '../types';

interface AppContextType {
  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  activeNoteId: string | null;
  setActiveNoteId: (id: string | null) => void;
  activeResourceId: string | null;
  setActiveResourceId: (id: string | null) => void;

  // Cross-view navigation helpers
  navigateAndOpenProject: (id: string) => void;
  navigateAndOpenNote: (id: string) => void;
  navigateAndOpenResource: (id: string) => void;

  // Global entity state (single source of truth)
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
  resources: Resource[];
  setResources: React.Dispatch<React.SetStateAction<Resource[]>>;
  inboxItems: InboxItem[];
  setInboxItems: React.Dispatch<React.SetStateAction<InboxItem[]>>;

  // Task mutation helpers
  moveTask: (taskId: string, newStatus: Task['status']) => void;

  // Global search
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // New Project inline creation
  isCreatingProject: boolean;
  setIsCreatingProject: (v: boolean) => void;
  // New Resource inline creation
  isCreatingResource: boolean;
  setIsCreatingResource: (v: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(mockProjects[0]?.id || null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(mockNotes[0]?.id || null);
  const [activeResourceId, setActiveResourceId] = useState<string | null>(mockResources[0]?.id || null);

  // Centralized entity state
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [notes, setNotes] = useState<Note[]>(mockNotes);
  const [resources, setResources] = useState<Resource[]>(mockResources);
  const [inboxItems, setInboxItems] = useState<InboxItem[]>([
    { id: 1, text: "Random thought on Rust...", date: "2 hours ago", type: 'idea' },
    { id: 2, text: "Resource: GitHub Repo", date: "4 hours ago", type: 'link' },
    { id: 3, text: "Need to review PR #124", date: "Yesterday", type: 'task' }
  ]);

  // Global search
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Inline creation flags
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [isCreatingResource, setIsCreatingResource] = useState(false);

  const navigateAndOpenProject = (id: string) => {
    setActiveProjectId(id);
    setActiveTab('projects');
  };

  const navigateAndOpenNote = (id: string) => {
    setActiveNoteId(id);
    setActiveTab('notes');
  };

  const navigateAndOpenResource = (id: string) => {
    setActiveResourceId(id);
    setActiveTab('vault');
  };

  const moveTask = useCallback((taskId: string, newStatus: Task['status']) => {
    setTasks(prev => prev.map(t =>
      t.id === taskId
        ? { ...t, status: newStatus, completed: newStatus === 'done' }
        : t
    ));
  }, []);

  return (
    <AppContext.Provider value={{
      activeTab, setActiveTab,
      activeProjectId, setActiveProjectId,
      activeNoteId, setActiveNoteId,
      activeResourceId, setActiveResourceId,
      navigateAndOpenProject, navigateAndOpenNote, navigateAndOpenResource,
      projects, setProjects,
      tasks, setTasks,
      notes, setNotes,
      resources, setResources,
      inboxItems, setInboxItems,
      moveTask,
      globalSearchQuery, setGlobalSearchQuery,
      isSearchOpen, setIsSearchOpen,
      isCreatingProject, setIsCreatingProject,
      isCreatingResource, setIsCreatingResource,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
