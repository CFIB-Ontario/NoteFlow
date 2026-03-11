import React, { createContext, useContext, useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Page, Note, Task, ViewType, Subtask, TrashItem, Tag, Template, AppSettings, KanbanColumn, WorkspaceCategory } from '../types';
import { DEFAULT_KANBAN_COLUMNS } from '../types';

const MAX_HISTORY = 100;

// Snapshot-based undo/redo state
interface StateSnapshot {
  notes: Note[];
  tasks: Task[];
  pages: Page[];
  timestamp: number;
}

interface AppContextType {
  // State
  pages: Page[];
  notes: Note[];
  tasks: Task[];
  trash: TrashItem[];
  tags: Tag[];
  templates: Template[];
  kanbanColumns: KanbanColumn[];
  currentView: ViewType;
  currentPageId: string | null;
  searchQuery: string;
  sidebarOpen: boolean;
  darkMode: boolean;
  settings: AppSettings;
  clipboard: { type: 'note' | 'task' | null; data: Note | Task | null };
  canUndo: boolean;
  canRedo: boolean;
  focusMode: boolean;
  activeWorkspace: WorkspaceCategory | 'all';

  // Direct setters for Firebase sync
  setNotes: (notes: Note[]) => void;
  setTasks: (tasks: Task[]) => void;
  setPages: (pages: Page[]) => void;
  setKanbanColumnsData: (columns: KanbanColumn[]) => void;

  // Page actions
  createPage: (title: string, icon: string, color: string) => Page;
  updatePage: (id: string, updates: Partial<Page>) => void;
  deletePage: (id: string) => void;
  duplicatePage: (id: string) => Page | null;

  // Note actions
  createNote: (pageId?: string | null, workspaceCategory?: WorkspaceCategory) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  duplicateNote: (id: string) => Note | null;
  linkNoteToNote: (noteId: string, targetNoteId: string) => void;
  linkNoteToTask: (noteId: string, taskId: string) => void;
  unlinkNoteFromNote: (noteId: string, targetNoteId: string) => void;
  unlinkNoteFromTask: (noteId: string, taskId: string) => void;
  addChecklistItem: (noteId: string, text: string) => void;
  toggleChecklistItem: (noteId: string, itemId: string) => void;
  deleteChecklistItem: (noteId: string, itemId: string) => void;

  // Task actions
  createTask: (pageId?: string | null, workspaceCategory?: WorkspaceCategory) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (id: string) => Task | null;
  toggleTask: (id: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  updateSubtask: (taskId: string, subtaskId: string, title: string) => void;

  // Trash actions
  moveToTrash: (type: 'note' | 'task' | 'page', id: string) => void;
  restoreFromTrash: (trashItemId: string) => void;
  permanentlyDelete: (trashItemId: string) => void;
  emptyTrash: () => void;

  // Tag actions
  createTag: (name: string, color: string) => Tag;
  updateTag: (id: string, updates: Partial<Tag>) => void;
  deleteTag: (id: string) => void;

  // Template actions
  createTemplate: (name: string, type: 'note' | 'task', icon: string, content: Partial<Note> | Partial<Task>) => Template;
  deleteTemplate: (id: string) => void;
  applyTemplate: (templateId: string, pageId?: string | null) => Note | Task | null;

  // Kanban actions
  setKanbanColumns: (columns: KanbanColumn[]) => void;
  addTaskWithData: (data: Partial<Task>) => Task;
  
  // Workspace actions
  setActiveWorkspace: (workspace: WorkspaceCategory | 'all') => void;
  
  // Reorder actions
  reorderNotes: (noteIds: string[]) => void;
  reorderTasks: (taskIds: string[]) => void;

  // Clipboard actions
  copyToClipboard: (type: 'note' | 'task', id: string) => void;
  pasteFromClipboard: (pageId?: string | null) => Note | Task | null;
  clearClipboard: () => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  saveSnapshot: () => void;

  // Navigation
  setCurrentView: (view: ViewType) => void;
  setCurrentPageId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  toggleSidebar: () => void;
  toggleDarkMode: () => void;
  toggleFocusMode: () => void;
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Helpers
  getPageById: (id: string | null) => Page | undefined;
  getNoteById: (id: string) => Note | undefined;
  getTaskById: (id: string) => Task | undefined;
  getNotesForPage: (pageId: string | null) => Note[];
  getTasksForPage: (pageId: string | null) => Task[];
  getLinkedItems: (type: 'note' | 'task', id: string) => { notes: Note[]; tasks: Task[] };
  getStatistics: () => { totalNotes: number; totalTasks: number; completedTasks: number; totalWords: number };
  exportData: () => string;
  importData: (jsonString: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultSettings: AppSettings = {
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [pages, setPages] = useLocalStorage<Page[]>('noteflow-pages', []);
  const [notes, setNotes] = useLocalStorage<Note[]>('noteflow-notes', []);
  const [tasks, setTasks] = useLocalStorage<Task[]>('noteflow-tasks', []);
  const [trash, setTrash] = useLocalStorage<TrashItem[]>('noteflow-trash', []);
  const [tags, setTags] = useLocalStorage<Tag[]>('noteflow-tags', []);
  const [templates, setTemplates] = useLocalStorage<Template[]>('noteflow-templates', []);
  const [currentView, setCurrentView] = useLocalStorage<ViewType>('noteflow-view', 'today');
  const [currentPageId, setCurrentPageId] = useLocalStorage<string | null>('noteflow-page', null);
  const [searchQuery, setSearchQuery] = useLocalStorage<string>('noteflow-search', '');
  const [sidebarOpen, setSidebarOpen] = useLocalStorage<boolean>('noteflow-sidebar', true);
  const [darkMode, setDarkMode] = useLocalStorage<boolean>('noteflow-darkmode', true);
  const [settings, setSettings] = useLocalStorage<AppSettings>('noteflow-settings', defaultSettings);
  const [clipboard, setClipboard] = useLocalStorage<{ type: 'note' | 'task' | null; data: Note | Task | null }>('noteflow-clipboard', { type: null, data: null });
  const [focusMode, setFocusMode] = useLocalStorage<boolean>('noteflow-focus', false);
  const [kanbanColumns, setKanbanColumns] = useLocalStorage<KanbanColumn[]>('noteflow-kanban-columns', DEFAULT_KANBAN_COLUMNS);
  const [activeWorkspace, setActiveWorkspace] = useLocalStorage<WorkspaceCategory | 'all'>('noteflow-workspace', 'all');

  // Undo/Redo state - using useState instead of useLocalStorage for better performance
  const [undoStack, setUndoStack] = useState<StateSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<StateSnapshot[]>([]);
  const isUndoRedoAction = useRef(false);
  const lastSnapshotTime = useRef(0);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  // Save a snapshot of current state
  const saveSnapshot = useCallback(() => {
    if (isUndoRedoAction.current) return;
    
    const now = Date.now();
    // Debounce snapshots - don't save if less than 500ms since last snapshot
    if (now - lastSnapshotTime.current < 500) {
      // Clear existing timeout
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
      // Set new timeout to save after debounce period
      debounceTimeout.current = setTimeout(() => {
        const snapshot: StateSnapshot = {
          notes: JSON.parse(JSON.stringify(notes)),
          tasks: JSON.parse(JSON.stringify(tasks)),
          pages: JSON.parse(JSON.stringify(pages)),
          timestamp: Date.now(),
        };
        setUndoStack(prev => {
          const newStack = [...prev, snapshot];
          return newStack.slice(-MAX_HISTORY);
        });
        setRedoStack([]);
        lastSnapshotTime.current = Date.now();
      }, 500);
      return;
    }
    
    const snapshot: StateSnapshot = {
      notes: JSON.parse(JSON.stringify(notes)),
      tasks: JSON.parse(JSON.stringify(tasks)),
      pages: JSON.parse(JSON.stringify(pages)),
      timestamp: now,
    };
    
    setUndoStack(prev => {
      const newStack = [...prev, snapshot];
      return newStack.slice(-MAX_HISTORY);
    });
    setRedoStack([]);
    lastSnapshotTime.current = now;
  }, [notes, tasks, pages]);

  // Undo
  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    
    isUndoRedoAction.current = true;
    
    // Save current state to redo stack
    const currentSnapshot: StateSnapshot = {
      notes: JSON.parse(JSON.stringify(notes)),
      tasks: JSON.parse(JSON.stringify(tasks)),
      pages: JSON.parse(JSON.stringify(pages)),
      timestamp: Date.now(),
    };
    setRedoStack(prev => [...prev, currentSnapshot]);
    
    // Restore previous state
    const previousSnapshot = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    
    setNotes(previousSnapshot.notes);
    setTasks(previousSnapshot.tasks);
    setPages(previousSnapshot.pages);
    
    // Reset flag after state updates
    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 100);
  }, [undoStack, notes, tasks, pages, setNotes, setTasks, setPages]);

  // Redo
  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    
    isUndoRedoAction.current = true;
    
    // Save current state to undo stack
    const currentSnapshot: StateSnapshot = {
      notes: JSON.parse(JSON.stringify(notes)),
      tasks: JSON.parse(JSON.stringify(tasks)),
      pages: JSON.parse(JSON.stringify(pages)),
      timestamp: Date.now(),
    };
    setUndoStack(prev => [...prev, currentSnapshot]);
    
    // Restore next state
    const nextSnapshot = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, -1));
    
    setNotes(nextSnapshot.notes);
    setTasks(nextSnapshot.tasks);
    setPages(nextSnapshot.pages);
    
    // Reset flag after state updates
    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 100);
  }, [redoStack, notes, tasks, pages, setNotes, setTasks, setPages]);

  const canUndo = undoStack.length > 0;
  const canRedo = redoStack.length > 0;

  // Auto-save snapshot before changes (with effect cleanup)
  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  // Page actions
  const createPage = useCallback((title: string, icon: string, color: string): Page => {
    saveSnapshot();
    const newPage: Page = {
      id: uuidv4(),
      title,
      icon,
      color,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isArchived: false,
      isFavorite: false,
    };
    setPages(prev => [...prev, newPage]);
    return newPage;
  }, [setPages, saveSnapshot]);

  const updatePage = useCallback((id: string, updates: Partial<Page>) => {
    saveSnapshot();
    setPages(prev => prev.map(page => {
      if (page.id === id) {
        return { ...page, ...updates, updatedAt: Date.now() };
      }
      return page;
    }));
  }, [setPages, saveSnapshot]);

  const deletePage = useCallback((id: string) => {
    saveSnapshot();
    setPages(prev => prev.filter(p => p.id !== id));
    setNotes(prev => prev.map(note =>
      note.pageId === id ? { ...note, pageId: null } : note
    ));
    setTasks(prev => prev.map(task =>
      task.pageId === id ? { ...task, pageId: null } : task
    ));
    if (currentPageId === id) {
      setCurrentPageId(null);
      setCurrentView('all');
    }
  }, [saveSnapshot, setPages, setNotes, setTasks, currentPageId, setCurrentPageId, setCurrentView]);

  const duplicatePage = useCallback((id: string): Page | null => {
    const page = pages.find(p => p.id === id);
    if (!page) return null;
    
    saveSnapshot();
    const newPage: Page = {
      ...page,
      id: uuidv4(),
      title: `${page.title} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setPages(prev => [...prev, newPage]);
    return newPage;
  }, [pages, setPages, saveSnapshot]);

  // Note actions
  const createNote = useCallback((pageId: string | null = null, workspaceCategory: WorkspaceCategory = 'personal'): Note => {
    saveSnapshot();
    const maxOrder = notes.length > 0 ? Math.max(...notes.map(n => n.order || 0)) : 0;
    // Use activeWorkspace if it's not 'all', otherwise use the passed workspaceCategory
    const finalCategory = activeWorkspace !== 'all' ? activeWorkspace : workspaceCategory;
    const newNote: Note = {
      id: uuidv4(),
      title: '',
      content: '',
      pageId,
      color: settings.defaultNoteColor || '#ffffff',
      isPinned: false,
      linkedNoteIds: [],
      linkedTaskIds: [],
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isArchived: false,
      isFavorite: false,
      isLocked: false,
      checklist: [],
      attachments: [],
      wordCount: 0,
      category: finalCategory,
      order: maxOrder + 1,
    };
    setNotes(prev => [newNote, ...prev]);
    return newNote;
  }, [setNotes, settings.defaultNoteColor, saveSnapshot, notes, activeWorkspace]);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    saveSnapshot();
    setNotes(prev => prev.map(note => {
      if (note.id === id) {
        const wordCount = updates.content !== undefined 
          ? updates.content.trim().split(/\s+/).filter(w => w).length 
          : note.wordCount;
        return { ...note, ...updates, wordCount, updatedAt: Date.now() };
      }
      return note;
    }));
  }, [setNotes, saveSnapshot]);

  const deleteNote = useCallback((id: string) => {
    saveSnapshot();
    setNotes(prev => {
      const updatedNotes = prev.filter(n => n.id !== id);
      return updatedNotes.map(n => ({
        ...n,
        linkedNoteIds: n.linkedNoteIds.filter(linkId => linkId !== id),
      }));
    });
    setTasks(prev => prev.map(task => ({
      ...task,
      linkedNoteIds: task.linkedNoteIds.filter(linkId => linkId !== id),
    })));
  }, [saveSnapshot, setNotes, setTasks]);

  const duplicateNote = useCallback((id: string): Note | null => {
    const note = notes.find(n => n.id === id);
    if (!note) return null;
    
    saveSnapshot();
    const newNote: Note = {
      ...note,
      id: uuidv4(),
      title: `${note.title} (Copy)`,
      linkedNoteIds: [],
      linkedTaskIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes(prev => [newNote, ...prev]);
    return newNote;
  }, [notes, setNotes, saveSnapshot]);

  const linkNoteToNote = useCallback((noteId: string, targetNoteId: string) => {
    if (noteId === targetNoteId) return;
    saveSnapshot();
    setNotes(prev => prev.map(note => {
      if (note.id === noteId && !note.linkedNoteIds.includes(targetNoteId)) {
        return { ...note, linkedNoteIds: [...note.linkedNoteIds, targetNoteId], updatedAt: Date.now() };
      }
      if (note.id === targetNoteId && !note.linkedNoteIds.includes(noteId)) {
        return { ...note, linkedNoteIds: [...note.linkedNoteIds, noteId], updatedAt: Date.now() };
      }
      return note;
    }));
  }, [setNotes, saveSnapshot]);

  const linkNoteToTask = useCallback((noteId: string, taskId: string) => {
    saveSnapshot();
    setNotes(prev => prev.map(note =>
      note.id === noteId && !note.linkedTaskIds.includes(taskId)
        ? { ...note, linkedTaskIds: [...note.linkedTaskIds, taskId], updatedAt: Date.now() }
        : note
    ));
    setTasks(prev => prev.map(task =>
      task.id === taskId && !task.linkedNoteIds.includes(noteId)
        ? { ...task, linkedNoteIds: [...task.linkedNoteIds, noteId], updatedAt: Date.now() }
        : task
    ));
  }, [setNotes, setTasks, saveSnapshot]);

  const unlinkNoteFromNote = useCallback((noteId: string, targetNoteId: string) => {
    saveSnapshot();
    setNotes(prev => prev.map(note => {
      if (note.id === noteId) {
        return { ...note, linkedNoteIds: note.linkedNoteIds.filter(id => id !== targetNoteId), updatedAt: Date.now() };
      }
      if (note.id === targetNoteId) {
        return { ...note, linkedNoteIds: note.linkedNoteIds.filter(id => id !== noteId), updatedAt: Date.now() };
      }
      return note;
    }));
  }, [setNotes, saveSnapshot]);

  const unlinkNoteFromTask = useCallback((noteId: string, taskId: string) => {
    saveSnapshot();
    setNotes(prev => prev.map(note =>
      note.id === noteId
        ? { ...note, linkedTaskIds: note.linkedTaskIds.filter(id => id !== taskId), updatedAt: Date.now() }
        : note
    ));
    setTasks(prev => prev.map(task =>
      task.id === taskId
        ? { ...task, linkedNoteIds: task.linkedNoteIds.filter(id => id !== noteId), updatedAt: Date.now() }
        : task
    ));
  }, [setNotes, setTasks, saveSnapshot]);

  const addChecklistItem = useCallback((noteId: string, text: string) => {
    saveSnapshot();
    setNotes(prev => prev.map(note =>
      note.id === noteId
        ? { ...note, checklist: [...note.checklist, { id: uuidv4(), text, isChecked: false }], updatedAt: Date.now() }
        : note
    ));
  }, [setNotes, saveSnapshot]);

  const toggleChecklistItem = useCallback((noteId: string, itemId: string) => {
    setNotes(prev => prev.map(note =>
      note.id === noteId
        ? {
            ...note,
            checklist: note.checklist.map(item =>
              item.id === itemId ? { ...item, isChecked: !item.isChecked } : item
            ),
            updatedAt: Date.now(),
          }
        : note
    ));
  }, [setNotes]);

  const deleteChecklistItem = useCallback((noteId: string, itemId: string) => {
    saveSnapshot();
    setNotes(prev => prev.map(note =>
      note.id === noteId
        ? { ...note, checklist: note.checklist.filter(item => item.id !== itemId), updatedAt: Date.now() }
        : note
    ));
  }, [setNotes, saveSnapshot]);

  // Task actions
  const createTask = useCallback((pageId: string | null = null, workspaceCategory: WorkspaceCategory = 'personal'): Task => {
    saveSnapshot();
    const maxOrder = tasks.length > 0 ? Math.max(...tasks.map(t => t.order || 0)) : 0;
    // Use activeWorkspace if it's not 'all', otherwise use the passed workspaceCategory
    const finalCategory = activeWorkspace !== 'all' ? activeWorkspace : workspaceCategory;
    const newTask: Task = {
      id: uuidv4(),
      title: '',
      description: '',
      pageId,
      isCompleted: false,
      priority: settings.defaultTaskPriority || 'medium',
      dueDate: null,
      linkedNoteIds: [],
      linkedTaskIds: [],
      subtasks: [],
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      completedAt: null,
      isArchived: false,
      isFavorite: false,
      workspaceCategory: finalCategory,
      kanbanColumnId: 'backlog',
      order: maxOrder + 1,
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, [setTasks, settings.defaultTaskPriority, saveSnapshot, tasks, activeWorkspace]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    saveSnapshot();
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const updated = { ...task, ...updates, updatedAt: Date.now() };
        if (updates.isCompleted !== undefined) {
          updated.completedAt = updates.isCompleted ? Date.now() : null;
        }
        return updated;
      }
      return task;
    }));
  }, [setTasks, saveSnapshot]);

  const deleteTask = useCallback((id: string) => {
    saveSnapshot();
    setTasks(prev => {
      const updatedTasks = prev.filter(t => t.id !== id);
      return updatedTasks.map(t => ({
        ...t,
        linkedTaskIds: t.linkedTaskIds.filter(linkId => linkId !== id),
      }));
    });
    setNotes(prev => prev.map(note => ({
      ...note,
      linkedTaskIds: note.linkedTaskIds.filter(linkId => linkId !== id),
    })));
  }, [saveSnapshot, setTasks, setNotes]);

  const duplicateTask = useCallback((id: string): Task | null => {
    const task = tasks.find(t => t.id === id);
    if (!task) return null;
    
    saveSnapshot();
    const newTask: Task = {
      ...task,
      id: uuidv4(),
      title: `${task.title} (Copy)`,
      isCompleted: false,
      completedAt: null,
      linkedNoteIds: [],
      linkedTaskIds: [],
      subtasks: task.subtasks.map(st => ({ ...st, id: uuidv4(), isCompleted: false })),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, [tasks, setTasks, saveSnapshot]);

  const toggleTask = useCallback((id: string) => {
    saveSnapshot();
    setTasks(prev => prev.map(task =>
      task.id === id 
        ? { 
            ...task, 
            isCompleted: !task.isCompleted, 
            completedAt: !task.isCompleted ? Date.now() : null,
            updatedAt: Date.now() 
          } 
        : task
    ));
  }, [setTasks, saveSnapshot]);

  const addSubtask = useCallback((taskId: string, title: string) => {
    saveSnapshot();
    const newSubtask: Subtask = {
      id: uuidv4(),
      title,
      isCompleted: false,
    };
    setTasks(prev => prev.map(task =>
      task.id === taskId
        ? { ...task, subtasks: [...task.subtasks, newSubtask], updatedAt: Date.now() }
        : task
    ));
  }, [setTasks, saveSnapshot]);

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId
        ? {
            ...task,
            subtasks: task.subtasks.map(st =>
              st.id === subtaskId ? { ...st, isCompleted: !st.isCompleted } : st
            ),
            updatedAt: Date.now(),
          }
        : task
    ));
  }, [setTasks]);

  const deleteSubtask = useCallback((taskId: string, subtaskId: string) => {
    saveSnapshot();
    setTasks(prev => prev.map(task =>
      task.id === taskId
        ? { ...task, subtasks: task.subtasks.filter(st => st.id !== subtaskId), updatedAt: Date.now() }
        : task
    ));
  }, [setTasks, saveSnapshot]);

  const updateSubtask = useCallback((taskId: string, subtaskId: string, title: string) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId
        ? {
            ...task,
            subtasks: task.subtasks.map(st =>
              st.id === subtaskId ? { ...st, title } : st
            ),
            updatedAt: Date.now(),
          }
        : task
    ));
  }, [setTasks]);

  // Trash actions
  const moveToTrash = useCallback((type: 'note' | 'task' | 'page', id: string) => {
    saveSnapshot();
    let item: Note | Task | Page | undefined;
    
    if (type === 'note') {
      item = notes.find(n => n.id === id);
      if (item) {
        setNotes(prev => prev.filter(n => n.id !== id));
      }
    } else if (type === 'task') {
      item = tasks.find(t => t.id === id);
      if (item) {
        setTasks(prev => prev.filter(t => t.id !== id));
      }
    } else {
      item = pages.find(p => p.id === id);
      if (item) {
        setPages(prev => prev.filter(p => p.id !== id));
      }
    }
    
    if (item) {
      const trashItem: TrashItem = {
        id: uuidv4(),
        type,
        item,
        deletedAt: Date.now(),
      };
      setTrash(prev => [trashItem, ...prev]);
    }
  }, [notes, tasks, pages, setNotes, setTasks, setPages, setTrash, saveSnapshot]);

  const restoreFromTrash = useCallback((trashItemId: string) => {
    saveSnapshot();
    const trashItem = trash.find(t => t.id === trashItemId);
    if (!trashItem) return;
    
    if (trashItem.type === 'note') {
      setNotes(prev => [trashItem.item as Note, ...prev]);
    } else if (trashItem.type === 'task') {
      setTasks(prev => [trashItem.item as Task, ...prev]);
    } else {
      setPages(prev => [...prev, trashItem.item as Page]);
    }
    
    setTrash(prev => prev.filter(t => t.id !== trashItemId));
  }, [trash, setNotes, setTasks, setPages, setTrash, saveSnapshot]);

  const permanentlyDelete = useCallback((trashItemId: string) => {
    setTrash(prev => prev.filter(t => t.id !== trashItemId));
  }, [setTrash]);

  const emptyTrash = useCallback(() => {
    setTrash([]);
  }, [setTrash]);

  // Tag actions
  const createTag = useCallback((name: string, color: string): Tag => {
    const newTag: Tag = { id: uuidv4(), name, color };
    setTags(prev => [...prev, newTag]);
    return newTag;
  }, [setTags]);

  const updateTag = useCallback((id: string, updates: Partial<Tag>) => {
    setTags(prev => prev.map(tag =>
      tag.id === id ? { ...tag, ...updates } : tag
    ));
  }, [setTags]);

  const deleteTag = useCallback((id: string) => {
    setTags(prev => prev.filter(tag => tag.id !== id));
    setNotes(prev => prev.map(note => ({
      ...note,
      tags: note.tags.filter(tagId => tagId !== id),
    })));
    setTasks(prev => prev.map(task => ({
      ...task,
      tags: task.tags.filter(tagId => tagId !== id),
    })));
  }, [setTags, setNotes, setTasks]);

  // Template actions
  const createTemplate = useCallback((name: string, type: 'note' | 'task', icon: string, content: Partial<Note> | Partial<Task>): Template => {
    const newTemplate: Template = {
      id: uuidv4(),
      name,
      type,
      icon,
      content,
      createdAt: Date.now(),
    };
    setTemplates(prev => [...prev, newTemplate]);
    return newTemplate;
  }, [setTemplates]);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  }, [setTemplates]);

  const applyTemplate = useCallback((templateId: string, pageId?: string | null): Note | Task | null => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return null;
    
    if (template.type === 'note') {
      const content = template.content as Partial<Note>;
      const newNote = createNote(pageId);
      updateNote(newNote.id, { ...content, title: content.title || template.name });
      return newNote;
    } else {
      const content = template.content as Partial<Task>;
      const newTask = createTask(pageId);
      updateTask(newTask.id, { ...content, title: content.title || template.name });
      return newTask;
    }
  }, [templates, createNote, createTask, updateNote, updateTask]);

  // Add task with custom data
  const addTaskWithData = useCallback((data: Partial<Task>): Task => {
    saveSnapshot();
    const maxOrder = tasks.length > 0 ? Math.max(...tasks.map(t => t.order || 0)) : 0;
    const newTask: Task = {
      id: uuidv4(),
      title: data.title || '',
      description: data.description || '',
      pageId: data.pageId || null,
      isCompleted: data.isCompleted || false,
      priority: data.priority || settings.defaultTaskPriority || 'medium',
      dueDate: data.dueDate || null,
      linkedNoteIds: data.linkedNoteIds || [],
      linkedTaskIds: data.linkedTaskIds || [],
      subtasks: data.subtasks || [],
      tags: data.tags || [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      completedAt: null,
      isArchived: false,
      isFavorite: false,
      kanbanColumnId: data.kanbanColumnId,
      workspaceCategory: data.workspaceCategory || 'personal',
      order: maxOrder + 1,
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, [setTasks, settings.defaultTaskPriority, saveSnapshot, tasks]);

  // Clipboard actions
  const copyToClipboard = useCallback((type: 'note' | 'task', id: string) => {
    if (type === 'note') {
      const note = notes.find(n => n.id === id);
      if (note) {
        setClipboard({ type: 'note', data: { ...note } });
      }
    } else {
      const task = tasks.find(t => t.id === id);
      if (task) {
        setClipboard({ type: 'task', data: { ...task } });
      }
    }
  }, [notes, tasks, setClipboard]);

  const pasteFromClipboard = useCallback((pageId?: string | null): Note | Task | null => {
    if (!clipboard.type || !clipboard.data) return null;
    
    saveSnapshot();
    if (clipboard.type === 'note') {
      const data = clipboard.data as Note;
      const newNote: Note = {
        ...data,
        id: uuidv4(),
        pageId: pageId !== undefined ? pageId : data.pageId,
        title: `${data.title} (Pasted)`,
        linkedNoteIds: [],
        linkedTaskIds: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setNotes(prev => [newNote, ...prev]);
      return newNote;
    } else {
      const data = clipboard.data as Task;
      const newTask: Task = {
        ...data,
        id: uuidv4(),
        pageId: pageId !== undefined ? pageId : data.pageId,
        title: `${data.title} (Pasted)`,
        isCompleted: false,
        completedAt: null,
        linkedNoteIds: [],
        linkedTaskIds: [],
        subtasks: data.subtasks.map(st => ({ ...st, id: uuidv4(), isCompleted: false })),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setTasks(prev => [newTask, ...prev]);
      return newTask;
    }
  }, [clipboard, setNotes, setTasks, saveSnapshot]);

  const clearClipboard = useCallback(() => {
    setClipboard({ type: null, data: null });
  }, [setClipboard]);

  // Navigation
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, [setSidebarOpen]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => !prev);
  }, [setDarkMode]);

  const toggleFocusMode = useCallback(() => {
    setFocusMode(prev => !prev);
  }, [setFocusMode]);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, [setSettings]);

  // Helpers
  const getPageById = useCallback((id: string | null) => {
    return pages.find(page => page.id === id);
  }, [pages]);

  const getNoteById = useCallback((id: string) => {
    return notes.find(note => note.id === id);
  }, [notes]);

  const getTaskById = useCallback((id: string) => {
    return tasks.find(task => task.id === id);
  }, [tasks]);

  const getNotesForPage = useCallback((pageId: string | null) => {
    if (pageId === null) return notes.filter(n => !n.isArchived);
    return notes.filter(note => note.pageId === pageId && !note.isArchived);
  }, [notes]);

  const getTasksForPage = useCallback((pageId: string | null) => {
    if (pageId === null) return tasks.filter(t => !t.isArchived);
    return tasks.filter(task => task.pageId === pageId && !task.isArchived);
  }, [tasks]);

  const getLinkedItems = useCallback((type: 'note' | 'task', id: string) => {
    if (type === 'note') {
      const note = notes.find(n => n.id === id);
      if (!note) return { notes: [], tasks: [] };
      return {
        notes: notes.filter(n => note.linkedNoteIds.includes(n.id)),
        tasks: tasks.filter(t => note.linkedTaskIds.includes(t.id)),
      };
    } else {
      const task = tasks.find(t => t.id === id);
      if (!task) return { notes: [], tasks: [] };
      return {
        notes: notes.filter(n => task.linkedNoteIds.includes(n.id)),
        tasks: tasks.filter(t => task.linkedTaskIds.includes(t.id)),
      };
    }
  }, [notes, tasks]);

  const getStatistics = useCallback(() => {
    const totalNotes = notes.filter(n => !n.isArchived).length;
    const totalTasks = tasks.filter(t => !t.isArchived).length;
    const completedTasks = tasks.filter(t => t.isCompleted && !t.isArchived).length;
    const totalWords = notes.reduce((sum, n) => sum + n.wordCount, 0);
    return { totalNotes, totalTasks, completedTasks, totalWords };
  }, [notes, tasks]);

  const exportData = useCallback(() => {
    const data = {
      version: '1.0',
      exportedAt: Date.now(),
      pages,
      notes,
      tasks,
      tags,
      templates,
    };
    return JSON.stringify(data, null, 2);
  }, [pages, notes, tasks, tags, templates]);

  const importData = useCallback((jsonString: string): boolean => {
    try {
      saveSnapshot();
      const data = JSON.parse(jsonString);
      if (data.pages) setPages(data.pages);
      if (data.notes) setNotes(data.notes);
      if (data.tasks) setTasks(data.tasks);
      if (data.tags) setTags(data.tags);
      if (data.templates) setTemplates(data.templates);
      return true;
    } catch {
      return false;
    }
  }, [setPages, setNotes, setTasks, setTags, setTemplates, saveSnapshot]);

  // Reorder functions for drag and drop
  const reorderNotes = useCallback((noteIds: string[]) => {
    saveSnapshot();
    setNotes(prev => {
      const orderedNotes = noteIds.map((id, index) => {
        const note = prev.find(n => n.id === id);
        return note ? { ...note, order: index } : null;
      }).filter(Boolean) as Note[];
      
      const otherNotes = prev.filter(n => !noteIds.includes(n.id));
      return [...orderedNotes, ...otherNotes];
    });
  }, [setNotes, saveSnapshot]);

  const reorderTasks = useCallback((taskIds: string[]) => {
    saveSnapshot();
    setTasks(prev => {
      const orderedTasks = taskIds.map((id, index) => {
        const task = prev.find(t => t.id === id);
        return task ? { ...task, order: index } : null;
      }).filter(Boolean) as Task[];
      
      const otherTasks = prev.filter(t => !taskIds.includes(t.id));
      return [...orderedTasks, ...otherTasks];
    });
  }, [setTasks, saveSnapshot]);

  // Direct setters wrapped for Firebase sync
  const setNotesDirectly = useCallback((newNotes: Note[]) => {
    setNotes(newNotes);
  }, [setNotes]);

  const setTasksDirectly = useCallback((newTasks: Task[]) => {
    setTasks(newTasks);
  }, [setTasks]);

  const setPagesDirectly = useCallback((newPages: Page[]) => {
    setPages(newPages);
  }, [setPages]);

  const setKanbanColumnsData = useCallback((newColumns: KanbanColumn[]) => {
    setKanbanColumns(newColumns);
  }, [setKanbanColumns]);

  const value = useMemo(() => ({
    pages,
    notes,
    tasks,
    trash,
    tags,
    templates,
    kanbanColumns,
    currentView,
    currentPageId,
    searchQuery,
    sidebarOpen,
    darkMode,
    settings,
    clipboard,
    canUndo,
    canRedo,
    focusMode,
    activeWorkspace,
    setNotes: setNotesDirectly,
    setTasks: setTasksDirectly,
    setPages: setPagesDirectly,
    setKanbanColumnsData,
    createPage,
    updatePage,
    deletePage,
    duplicatePage,
    createNote,
    updateNote,
    deleteNote,
    duplicateNote,
    linkNoteToNote,
    linkNoteToTask,
    unlinkNoteFromNote,
    unlinkNoteFromTask,
    addChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    createTask,
    updateTask,
    deleteTask,
    duplicateTask,
    toggleTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    updateSubtask,
    moveToTrash,
    restoreFromTrash,
    permanentlyDelete,
    emptyTrash,
    createTag,
    updateTag,
    deleteTag,
    createTemplate,
    deleteTemplate,
    applyTemplate,
    setKanbanColumns,
    addTaskWithData,
    setActiveWorkspace,
    reorderNotes,
    reorderTasks,
    copyToClipboard,
    pasteFromClipboard,
    clearClipboard,
    undo,
    redo,
    saveSnapshot,
    setCurrentView,
    setCurrentPageId,
    setSearchQuery,
    toggleSidebar,
    toggleDarkMode,
    toggleFocusMode,
    updateSettings,
    getPageById,
    getNoteById,
    getTaskById,
    getNotesForPage,
    getTasksForPage,
    getLinkedItems,
    getStatistics,
    exportData,
    importData,
  }), [
    pages, notes, tasks, trash, tags, templates, kanbanColumns, currentView, currentPageId, searchQuery, 
    sidebarOpen, darkMode, settings, clipboard, canUndo, canRedo, focusMode, activeWorkspace,
    setNotesDirectly, setTasksDirectly, setPagesDirectly, setKanbanColumnsData,
    createPage, updatePage, deletePage, duplicatePage,
    createNote, updateNote, deleteNote, duplicateNote, linkNoteToNote, linkNoteToTask, 
    unlinkNoteFromNote, unlinkNoteFromTask, addChecklistItem, toggleChecklistItem, deleteChecklistItem,
    createTask, updateTask, deleteTask, duplicateTask, toggleTask, addSubtask, toggleSubtask, 
    deleteSubtask, updateSubtask,
    moveToTrash, restoreFromTrash, permanentlyDelete, emptyTrash,
    createTag, updateTag, deleteTag,
    createTemplate, deleteTemplate, applyTemplate,
    setKanbanColumns, addTaskWithData, setActiveWorkspace, reorderNotes, reorderTasks,
    copyToClipboard, pasteFromClipboard, clearClipboard,
    undo, redo, saveSnapshot,
    setCurrentView, setCurrentPageId, setSearchQuery, toggleSidebar, toggleDarkMode, toggleFocusMode,
    updateSettings, getPageById, getNoteById, getTaskById, getNotesForPage, getTasksForPage, 
    getLinkedItems, getStatistics, exportData, importData,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
