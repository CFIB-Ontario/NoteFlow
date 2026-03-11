export interface Page {
  id: string;
  title: string;
  icon: string;
  color: string;
  createdAt: number;
  updatedAt: number;
  isArchived: boolean;
  isFavorite: boolean;
}

export type WorkspaceCategory = 'personal' | 'work';

export interface Note {
  id: string;
  title: string;
  content: string;
  pageId: string | null;
  color: string;
  isPinned: boolean;
  linkedNoteIds: string[];
  linkedTaskIds: string[];
  tags: string[];
  createdAt: number;
  updatedAt: number;
  isArchived: boolean;
  isFavorite: boolean;
  isLocked: boolean;
  lockPassword?: string;
  reminder?: number | null;
  checklist: ChecklistItem[];
  attachments: Attachment[];
  wordCount: number;
  lastEditedBy?: string;
  category: WorkspaceCategory;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  pageId: string | null;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: number | null;
  linkedNoteIds: string[];
  linkedTaskIds: string[];
  subtasks: Subtask[];
  tags: string[];
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
  isArchived: boolean;
  isFavorite: boolean;
  reminder?: number | null;
  recurrence?: RecurrenceType | null;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes
  workspaceCategory: WorkspaceCategory;
  kanbanColumnId?: string;
  order: number;
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
  isChecked: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  data: string; // base64
  size: number;
  createdAt: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Template {
  id: string;
  name: string;
  type: 'note' | 'task';
  icon: string;
  content: Partial<Note> | Partial<Task>;
  createdAt: number;
}

export type RecurrenceType = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';

export type ViewType = 'all' | 'notes' | 'tasks' | 'page' | 'favorites' | 'archive' | 'trash' | 'calendar' | 'monthly-calendar' | 'kanban' | 'today';
export type SortType = 'recent' | 'alphabetical' | 'created' | 'priority' | 'dueDate';
export type LayoutType = 'grid' | 'list' | 'compact';

export interface SearchResult {
  type: 'note' | 'task' | 'page';
  item: Note | Task | Page;
  matchedFields: string[];
  score: number;
}

export interface TrashItem {
  id: string;
  type: 'note' | 'task' | 'page';
  item: Note | Task | Page;
  deletedAt: number;
}

export interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  order: number;
}

export const DEFAULT_KANBAN_COLUMNS: KanbanColumn[] = [
  { id: 'backlog', title: 'Recently Added', color: '#6b7280', order: 0 },
  { id: 'todo', title: 'To Do', color: '#3b82f6', order: 1 },
  { id: 'in-progress', title: 'In Progress', color: '#f59e0b', order: 2 },
  { id: 'review', title: 'Review', color: '#8b5cf6', order: 3 },
  { id: 'done', title: 'Done', color: '#22c55e', order: 4 },
];

export interface HistoryEntry {
  id: string;
  type: 'create' | 'update' | 'delete' | 'restore';
  entityType: 'note' | 'task' | 'page';
  entityId: string;
  previousState: Note | Task | Page | null;
  newState: Note | Task | Page | null;
  timestamp: number;
}

export interface AppSettings {
  defaultNoteColor: string;
  defaultTaskPriority: 'low' | 'medium' | 'high';
  autoSave: boolean;
  confirmDelete: boolean;
  showWordCount: boolean;
  showReminders: boolean;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  focusModeEnabled: boolean;
  soundEnabled: boolean;
  compactMode: boolean;
}

export interface PomodoroState {
  isRunning: boolean;
  mode: 'work' | 'shortBreak' | 'longBreak';
  timeRemaining: number;
  sessionsCompleted: number;
  currentTaskId: string | null;
}

export interface Statistics {
  totalNotes: number;
  totalTasks: number;
  completedTasks: number;
  totalWords: number;
  streakDays: number;
  lastActiveDate: string;
  tasksByPriority: Record<string, number>;
  tasksByDay: Record<string, number>;
  productivityScore: number;
}

export interface AppState {
  pages: Page[];
  notes: Note[];
  tasks: Task[];
  trash: TrashItem[];
  tags: Tag[];
  templates: Template[];
  history: HistoryEntry[];
  historyIndex: number;
  currentView: ViewType;
  currentPageId: string | null;
  searchQuery: string;
  sidebarOpen: boolean;
  darkMode: boolean;
  settings: AppSettings;
  pomodoro: PomodoroState;
  statistics: Statistics;
  clipboard: { type: 'note' | 'task' | null; data: Note | Task | null };
  kanbanColumns: KanbanColumn[];
  activeWorkspace: WorkspaceCategory | 'all';
}

export const NOTE_COLORS = [
  '#ffffff',
  '#fef3c7',
  '#fce7f3',
  '#dbeafe',
  '#d1fae5',
  '#e0e7ff',
  '#fae8ff',
  '#fed7aa',
  '#ccfbf1',
  '#f3e8ff',
  '#fecaca',
  '#bfdbfe',
];

export const NOTE_COLORS_DARK = [
  '#1f2937',
  '#78350f',
  '#831843',
  '#1e3a5f',
  '#064e3b',
  '#312e81',
  '#701a75',
  '#7c2d12',
  '#134e4a',
  '#581c87',
  '#7f1d1d',
  '#1e3a8a',
];

export const PAGE_COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#3b82f6',
];

export const PAGE_ICONS = [
  '📄', '📝', '📋', '📌', '🎯', '💡', '🚀', '⭐', '💼', '🏠',
  '🎨', '📊', '📈', '🔬', '🎓', '💻', '🎵', '📚', '✈️', '🌟',
  '🔥', '💎', '🎪', '🏆', '🌈', '🎁', '🔔', '💰', '🎮', '🍀',
];

export const TAG_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899',
];

export const TASK_CATEGORIES = [
  'Personal', 'Work', 'Health', 'Finance', 'Learning',
  'Shopping', 'Travel', 'Home', 'Family', 'Other',
];

export const DEFAULT_SETTINGS: AppSettings = {
  defaultNoteColor: '#ffffff',
  defaultTaskPriority: 'medium',
  autoSave: true,
  confirmDelete: true,
  showWordCount: true,
  showReminders: true,
  dateFormat: 'MMM dd, yyyy',
  timeFormat: '12h',
  focusModeEnabled: false,
  soundEnabled: true,
  compactMode: false,
};
