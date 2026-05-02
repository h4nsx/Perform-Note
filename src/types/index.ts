export interface Project {
  id: string;
  name: string;
  color: string;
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
  title: string;
  url: string;
  projectId?: string | null;
  dateAdded: string;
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
