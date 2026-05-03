import { Project, Task, TimelineEvent, Note, Resource } from '../types';

export const mockProjects: Project[] = [
  { id: 'p1', name: 'Personal OS', description: 'Building the ultimate productivity operating system.', color: 'from-blue-500 to-indigo-500', status: 'active', createdAt: '2026-04-01T10:00:00Z', updatedAt: '2026-05-02T10:00:00Z', tasksCompleted: 12, tasksTotal: 24 },
  { id: 'p2', name: 'AI Logistics API', description: 'API for managing global shipping routes using LLMs.', color: 'from-emerald-500 to-teal-500', status: 'active', createdAt: '2026-04-15T08:30:00Z', updatedAt: '2026-05-01T14:20:00Z', tasksCompleted: 3, tasksTotal: 10 },
  { id: 'p3', name: 'Writing Vault', description: 'Centralized repository for all long-form essays and drafts.', color: 'from-purple-500 to-pink-500', status: 'completed', createdAt: '2026-01-10T09:00:00Z', updatedAt: '2026-03-20T16:00:00Z', tasksCompleted: 8, tasksTotal: 8 },
];

export const mockTasks: Task[] = [
  { id: 't1', title: 'Refactor App.tsx into components', description: 'Break down the monolithic App file into clean React components.', projectId: 'p1', dateCategory: 'today', dueDate: '2026-05-03T12:00:00Z', completed: false, status: 'in-progress', priority: 'high', linkedNotes: ['n1'], linkedResources: ['r1'] },
  { id: 't2', title: 'Design Database Schema', projectId: 'p1', dateCategory: 'today', dueDate: '2026-05-03T17:00:00Z', completed: true, status: 'done', priority: 'medium' },
  { id: 't3', title: 'Buy groceries', projectId: null, dateCategory: 'today', dueDate: '2026-05-03T18:00:00Z', completed: false, status: 'todo', priority: 'low' },
  { id: 't4', title: 'Read Tauri documentation', projectId: null, dateCategory: 'weekend', dueDate: '2026-05-08T10:00:00Z', completed: false, status: 'todo', priority: 'medium', linkedResources: ['r2'] },
  { id: 't5', title: 'Setup CI/CD pipeline', projectId: 'p2', dateCategory: 'weekend', dueDate: '2026-05-09T14:00:00Z', completed: false, status: 'todo', priority: 'high' },
  { id: 't6', title: 'Write unit tests', projectId: 'p2', dateCategory: 'today', dueDate: '2026-05-03T20:00:00Z', completed: false, status: 'in-progress', priority: 'medium' },
];

export const mockTimeline: TimelineEvent[] = [
  { id: 'e1', title: 'System Architecture', time: '2h ago', type: 'note' },
  { id: 'e2', title: 'Meeting: API Specs', time: 'Yesterday', type: 'note' },
  { id: 'e3', title: 'Figma Designs', time: '3 days ago', type: 'resource' },
];

export const mockNotes: Note[] = [
  {
    id: 'n1',
    title: 'System Architecture Specs',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'System Architecture' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'This document defines the core architecture.' }] }
      ]
    },
    projectId: 'p1',
    tags: ['architecture', 'backend'],
    createdAt: '2026-05-01T10:00:00Z',
    updatedAt: '2026-05-02T15:30:00Z',
    linkedTaskIds: ['t1'],
    linkedResourceIds: []
  },
  {
    id: 'n2',
    title: 'Meeting Notes: Q3 Planning',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Action Items' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Need to finalize the database schema.' }] }
      ]
    },
    projectId: null,
    tags: ['meeting', 'planning'],
    createdAt: '2026-05-03T09:00:00Z',
    updatedAt: '2026-05-03T09:30:00Z',
    linkedTaskIds: ['t2'],
    linkedResourceIds: []
  }
];

export const mockResources: Resource[] = [
  {
    id: 'r1',
    type: 'url',
    title: 'OAuth 2.0 Simplified',
    link: 'https://oauth.net/2/',
    domain: 'oauth.net',
    projectId: 'p2',
    tags: ['auth', 'backend'],
    createdAt: '2026-05-02T10:00:00Z',
    linkedTaskIds: ['t1'],
    linkedNoteIds: ['n1']
  },
  {
    id: 'r2',
    type: 'pdf',
    title: 'Tauri Architecture Guide.pdf',
    link: 'file://local/tauri-arch.pdf',
    projectId: null,
    tags: ['desktop', 'rust'],
    createdAt: '2026-05-03T09:15:00Z',
    linkedTaskIds: ['t4'],
    linkedNoteIds: []
  }
];
