export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  status: 'active' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
  tasksCompleted: number;
  tasksTotal: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  projectId: string | null;
  dateCategory: 'today' | 'weekend' | 'upcoming';
  dueDate?: string;
  completed: boolean;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  linkedNotes?: string[];
  linkedResources?: string[];
}

export interface InboxItem {
  id: number;
  text: string;
  date: string;
  type?: 'task' | 'note' | 'idea' | 'link' | 'unprocessed';
}

export interface TimelineEvent {
  id: string;
  title: string;
  time: string;
  type: 'note' | 'resource';
}

export interface Resource {
  id: string;
  type: 'url' | 'pdf';
  title: string;
  link: string;
  domain?: string;
  projectId?: string | null;
  tags: string[];
  createdAt: string;
  linkedNoteIds?: string[];
  linkedTaskIds?: string[];
}

export interface Note {
  id: string;
  title: string;
  content: any;
  projectId: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  linkedTaskIds?: string[];
  linkedResourceIds?: string[];
}
