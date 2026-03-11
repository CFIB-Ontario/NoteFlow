import { useState, useMemo } from 'react';
import { 
  Plus, FileText, CheckSquare, Menu, Sparkles, ArrowUpDown, Grid3X3, List,
  Star, Archive, Trash2, RotateCcw, LayoutList, Briefcase, User
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SearchBar } from './SearchBar';
import { NoteCard } from './NoteCard';
import { TaskCard } from './TaskCard';
import { NoteEditor } from './NoteEditor';
import { TaskEditor } from './TaskEditor';
import { CommandBar } from './CommandBar';
import { KanbanBoard } from './KanbanBoard';
import { CompactListView } from './CompactListView';
import { DailyOverview } from './DailyOverview';
import { MonthlyCalendar } from './MonthlyCalendar';
import { SyncButton } from './SyncButton';
import { cn } from '../utils/cn';
import type { Note, Task } from '../types';
import { format, isToday, startOfWeek, addDays, isSameDay } from 'date-fns';

type SortType = 'recent' | 'alphabetical' | 'created' | 'priority' | 'dueDate';
type LayoutType = 'grid' | 'list' | 'compact';

interface FirebaseSyncProps {
  syncStatus: 'synced' | 'syncing' | 'error' | 'offline';
  lastSyncTime: Date | null;
  isConfigured: boolean;
  isOnline: boolean;
  syncNow: () => Promise<void>;
  pullFromCloud: () => Promise<void>;
  enableRealtime: () => void;
  disableRealtime: () => void;
  isRealtimeEnabled: boolean;
  syncError: string | null;
  pendingChanges: number;
}

interface MainContentProps {
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
  firebaseSync?: FirebaseSyncProps;
}

export function MainContent({ onOpenSettings, onOpenShortcuts, firebaseSync }: MainContentProps) {
  const {
    notes,
    tasks,
    trash,
    currentView,
    currentPageId,
    darkMode,
    sidebarOpen,
    focusMode,
    activeWorkspace,
    setActiveWorkspace,
    createNote,
    createTask,
    toggleSidebar,
    getPageById,
    restoreFromTrash,
    permanentlyDelete,
  } = useApp();

  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [sortBy, setSortBy] = useState<SortType>('recent');
  const [layout, setLayout] = useState<LayoutType>('grid');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [selectedCalendarDate] = useState(new Date());

  const currentPage = getPageById(currentPageId);

  // Get filtered data based on view and workspace
  const { filteredNotes, filteredTasks } = useMemo(() => {
    let noteResult: Note[] = [];
    let taskResult: Task[] = [];

    switch (currentView) {
      case 'all':
        noteResult = notes.filter(n => !n.isArchived);
        taskResult = tasks.filter(t => !t.isArchived);
        break;
      case 'notes':
        noteResult = notes.filter(n => !n.isArchived);
        break;
      case 'tasks':
        taskResult = tasks.filter(t => !t.isArchived);
        break;
      case 'favorites':
        noteResult = notes.filter(n => n.isFavorite && !n.isArchived);
        taskResult = tasks.filter(t => t.isFavorite && !t.isArchived);
        break;
      case 'archive':
        noteResult = notes.filter(n => n.isArchived);
        taskResult = tasks.filter(t => t.isArchived);
        break;
      case 'page':
        noteResult = notes.filter(n => n.pageId === currentPageId && !n.isArchived);
        taskResult = tasks.filter(t => t.pageId === currentPageId && !t.isArchived);
        break;
      case 'calendar':
        taskResult = tasks.filter(t => t.dueDate && !t.isArchived);
        break;
      case 'kanban':
        taskResult = tasks.filter(t => !t.isArchived);
        break;
      default:
        break;
    }

    // Filter by workspace if not 'all'
    if (activeWorkspace !== 'all') {
      noteResult = noteResult.filter(n => n.category === activeWorkspace);
      taskResult = taskResult.filter(t => t.workspaceCategory === activeWorkspace);
    }

    // Sort notes
    noteResult = [...noteResult].sort((a, b) => {
      if (sortBy === 'recent') return b.updatedAt - a.updatedAt;
      if (sortBy === 'created') return b.createdAt - a.createdAt;
      if (sortBy === 'alphabetical') return (a.title || 'Untitled').localeCompare(b.title || 'Untitled');
      return 0;
    });

    // Pinned notes first
    const pinnedNotes = noteResult.filter(n => n.isPinned);
    const unpinnedNotes = noteResult.filter(n => !n.isPinned);
    noteResult = [...pinnedNotes, ...unpinnedNotes];

    // Sort tasks
    taskResult = [...taskResult].sort((a, b) => {
      if (sortBy === 'recent') return b.updatedAt - a.updatedAt;
      if (sortBy === 'created') return b.createdAt - a.createdAt;
      if (sortBy === 'alphabetical') return (a.title || 'Untitled').localeCompare(b.title || 'Untitled');
      if (sortBy === 'priority') {
        const priority = { urgent: 0, high: 1, medium: 2, low: 3 };
        return priority[a.priority] - priority[b.priority];
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate - b.dueDate;
      }
      return 0;
    });

    // Incomplete tasks first
    const incompleteTasks = taskResult.filter(t => !t.isCompleted);
    const completedTasks = taskResult.filter(t => t.isCompleted);
    taskResult = [...incompleteTasks, ...completedTasks];

    return { filteredNotes: noteResult, filteredTasks: taskResult };
  }, [notes, tasks, currentView, currentPageId, sortBy, activeWorkspace]);

  const showNotes = ['all', 'notes', 'page', 'favorites', 'archive'].includes(currentView);
  const showTasks = ['all', 'tasks', 'page', 'favorites', 'archive', 'calendar', 'kanban'].includes(currentView);

  const handleCreateNote = () => {
    const note = createNote(currentPageId);
    setEditingNote(note);
  };

  const handleCreateTask = () => {
    const task = createTask(currentPageId);
    setEditingTask(task);
  };

  const getTitle = () => {
    if (currentPage) return currentPage.title;
    switch (currentView) {
      case 'all': return 'All Items';
      case 'notes': return 'Notes';
      case 'tasks': return 'Tasks';
      case 'favorites': return 'Favorites';
      case 'archive': return 'Archive';
      case 'trash': return 'Trash';
      case 'calendar': return 'Week View';
      case 'monthly-calendar': return 'Month View';
      case 'kanban': return 'Kanban Board';
      case 'today': return 'Today';
      default: return 'NoteFlow';
    }
  };

  const getIcon = () => {
    if (currentPage) return currentPage.icon;
    switch (currentView) {
      case 'all': return '🏠';
      case 'notes': return '📝';
      case 'tasks': return '✅';
      case 'favorites': return '⭐';
      case 'archive': return '📦';
      case 'trash': return '🗑️';
      case 'calendar': return '📅';
      case 'monthly-calendar': return '🗓️';
      case 'kanban': return '📊';
      case 'today': return '🌅';
      default: return '📄';
    }
  };

  const totalItems = (showNotes ? filteredNotes.length : 0) + (showTasks ? filteredTasks.length : 0);

  // Calendar helpers
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekStart = startOfWeek(selectedCalendarDate);
  const calendarDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getTasksForDate = (date: Date) => {
    return filteredTasks.filter(t => t.dueDate && isSameDay(new Date(t.dueDate), date));
  };

  

  // Render today view (Daily Overview)
  if (currentView === 'today') {
    return (
      <div className={cn(
        'flex-1 flex flex-col min-h-screen overflow-hidden',
        darkMode ? 'bg-slate-950' : 'bg-gray-50'
      )}>
        <header className={cn(
          'sticky top-0 z-30 backdrop-blur-xl',
          darkMode ? 'bg-slate-950/80 border-b border-slate-800' : 'bg-gray-50/80 border-b border-gray-200'
        )}>
          <div className="px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              {!sidebarOpen && (
                <button onClick={toggleSidebar} className={cn('p-2 rounded-xl transition-colors', darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600')}>
                  <Menu size={20} />
                </button>
              )}
              <SearchBar />
              {firebaseSync && (
                <SyncButton
                  syncStatus={firebaseSync.syncStatus}
                  lastSyncTime={firebaseSync.lastSyncTime}
                  isConfigured={firebaseSync.isConfigured}
                  isOnline={firebaseSync.isOnline}
                  syncNow={firebaseSync.syncNow}
                  pullFromCloud={firebaseSync.pullFromCloud}
                  enableRealtime={firebaseSync.enableRealtime}
                  disableRealtime={firebaseSync.disableRealtime}
                  isRealtimeEnabled={firebaseSync.isRealtimeEnabled}
                  syncError={firebaseSync.syncError}
                  pendingChanges={firebaseSync.pendingChanges}
                  darkMode={darkMode}
                  onOpenSettings={onOpenSettings}
                />
              )}
              <CommandBar onOpenSettings={onOpenSettings} onOpenShortcuts={onOpenShortcuts} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <DailyOverview 
            onEditNote={(note) => setEditingNote(note)}
            onEditTask={(task) => setEditingTask(task)}
          />
        </main>

        {editingNote && <NoteEditor note={editingNote} onClose={() => setEditingNote(null)} />}
        {editingTask && <TaskEditor task={editingTask} onClose={() => setEditingTask(null)} />}
      </div>
    );
  }

  // Render trash view
  if (currentView === 'trash') {
    return (
      <div className={cn(
        'flex-1 flex flex-col min-h-screen overflow-hidden',
        darkMode ? 'bg-slate-950' : 'bg-gray-50'
      )}>
        <header className={cn(
          'sticky top-0 z-30 backdrop-blur-xl',
          darkMode ? 'bg-slate-950/80 border-b border-slate-800' : 'bg-gray-50/80 border-b border-gray-200'
        )}>
          <div className="px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4 mb-4">
              {!sidebarOpen && (
                <button onClick={toggleSidebar} className={cn('p-2 rounded-xl transition-colors', darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600')}>
                  <Menu size={20} />
                </button>
              )}
              <SearchBar />
              <CommandBar onOpenSettings={onOpenSettings} onOpenShortcuts={onOpenShortcuts} />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-3xl">🗑️</span>
              <div>
                <h1 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-gray-900')}>Trash</h1>
                <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>{trash.length} item{trash.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
          {trash.length === 0 ? (
            <div className={cn('flex flex-col items-center justify-center py-20', darkMode ? 'text-gray-400' : 'text-gray-500')}>
              <Trash2 size={48} className="mb-4 opacity-50" />
              <p>Trash is empty</p>
            </div>
          ) : (
            <div className="space-y-3">
              {trash.map(item => (
                <div key={item.id} className={cn('flex items-center justify-between p-4 rounded-xl', darkMode ? 'bg-slate-800/50' : 'bg-white')}>
                  <div className="flex items-center gap-3">
                    {item.type === 'note' ? <FileText className="text-amber-400" size={20} /> : <CheckSquare className="text-emerald-400" size={20} />}
                    <div>
                      <p className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        {(item.item as Note | Task).title || 'Untitled'}
                      </p>
                      <p className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                        Deleted {format(item.deletedAt, 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => restoreFromTrash(item.id)}
                      className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors"
                      title="Restore"
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button
                      onClick={() => permanentlyDelete(item.id)}
                      className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                      title="Delete permanently"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  // Render calendar view
  if (currentView === 'calendar') {
    return (
      <div className={cn(
        'flex-1 flex flex-col min-h-screen overflow-hidden',
        darkMode ? 'bg-slate-950' : 'bg-gray-50'
      )}>
        <header className={cn(
          'sticky top-0 z-30 backdrop-blur-xl',
          darkMode ? 'bg-slate-950/80 border-b border-slate-800' : 'bg-gray-50/80 border-b border-gray-200'
        )}>
          <div className="px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4 mb-4">
              {!sidebarOpen && (
                <button onClick={toggleSidebar} className={cn('p-2 rounded-xl transition-colors', darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600')}>
                  <Menu size={20} />
                </button>
              )}
              <SearchBar />
              <CommandBar onOpenSettings={onOpenSettings} onOpenShortcuts={onOpenShortcuts} />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">📅</span>
                <div>
                  <h1 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-gray-900')}>Calendar</h1>
                  <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>{format(selectedCalendarDate, 'MMMM yyyy')}</p>
                </div>
              </div>
              <button onClick={handleCreateTask} className={cn('inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/25')}>
                <Plus size={16} />
                <span>Task</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
          <div className="grid grid-cols-7 gap-4">
            {calendarDays.map((day, i) => (
              <div key={i} className={cn(
                'min-h-[200px] rounded-xl p-3',
                isToday(day) ? 'ring-2 ring-indigo-500' : '',
                darkMode ? 'bg-slate-800/50' : 'bg-white'
              )}>
                <div className="flex items-center justify-between mb-3">
                  <span className={cn('text-xs font-medium', darkMode ? 'text-gray-400' : 'text-gray-500')}>{weekDays[i]}</span>
                  <span className={cn(
                    'w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium',
                    isToday(day) ? 'bg-indigo-500 text-white' : darkMode ? 'text-white' : 'text-gray-900'
                  )}>{format(day, 'd')}</span>
                </div>
                <div className="space-y-1">
                  {getTasksForDate(day).slice(0, 5).map(task => (
                    <button
                      key={task.id}
                      onClick={() => setEditingTask(task)}
                      className={cn(
                        'w-full text-left px-2 py-1 rounded text-xs truncate',
                        task.isCompleted ? 'line-through opacity-50' : '',
                        task.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                        task.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                        darkMode ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                      )}
                    >
                      {task.title || 'Untitled'}
                    </button>
                  ))}
                  {getTasksForDate(day).length > 5 && (
                    <span className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                      +{getTasksForDate(day).length - 5} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>

        {editingTask && <TaskEditor task={editingTask} onClose={() => setEditingTask(null)} />}
      </div>
    );
  }

  // Render kanban view
  if (currentView === 'kanban') {
    return (
      <div className={cn(
        'flex-1 flex flex-col min-h-screen overflow-hidden',
        darkMode ? 'bg-slate-950' : 'bg-gray-50'
      )}>
        <header className={cn(
          'sticky top-0 z-30 backdrop-blur-xl',
          darkMode ? 'bg-slate-950/80 border-b border-slate-800' : 'bg-gray-50/80 border-b border-gray-200'
        )}>
          <div className="px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4 mb-4">
              {!sidebarOpen && (
                <button onClick={toggleSidebar} className={cn('p-2 rounded-xl transition-colors', darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600')}>
                  <Menu size={20} />
                </button>
              )}
              <SearchBar />
              <CommandBar onOpenSettings={onOpenSettings} onOpenShortcuts={onOpenShortcuts} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden px-4 lg:px-8 py-4">
          <KanbanBoard />
        </main>

        {editingTask && <TaskEditor task={editingTask} onClose={() => setEditingTask(null)} />}
      </div>
    );
  }

  // Render monthly calendar view
  if (currentView === 'monthly-calendar') {
    return (
      <div className={cn(
        'flex-1 flex flex-col min-h-screen overflow-hidden',
        darkMode ? 'bg-slate-950' : 'bg-gray-50'
      )}>
        <header className={cn(
          'sticky top-0 z-30 backdrop-blur-xl',
          darkMode ? 'bg-slate-950/80 border-b border-slate-800' : 'bg-gray-50/80 border-b border-gray-200'
        )}>
          <div className="px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              {!sidebarOpen && (
                <button onClick={toggleSidebar} className={cn('p-2 rounded-xl transition-colors', darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600')}>
                  <Menu size={20} />
                </button>
              )}
              <SearchBar />
              <CommandBar onOpenSettings={onOpenSettings} onOpenShortcuts={onOpenShortcuts} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <MonthlyCalendar 
            onEditTask={(task) => setEditingTask(task)}
            onEditNote={(note) => setEditingNote(note)}
          />
        </main>

        {editingNote && <NoteEditor note={editingNote} onClose={() => setEditingNote(null)} />}
        {editingTask && <TaskEditor task={editingTask} onClose={() => setEditingTask(null)} />}
      </div>
    );
  }

  return (
    <div className={cn(
      'flex-1 flex flex-col min-h-screen overflow-hidden transition-all',
      darkMode ? 'bg-slate-950' : 'bg-gray-50',
      focusMode && 'max-w-4xl mx-auto'
    )}>
      {/* Header */}
      <header className={cn(
        'sticky top-0 z-30 backdrop-blur-xl',
        darkMode ? 'bg-slate-950/80 border-b border-slate-800' : 'bg-gray-50/80 border-b border-gray-200'
      )}>
        <div className="px-4 lg:px-8 py-4">
          <div className="flex items-center gap-4 mb-4">
            {!sidebarOpen && (
              <button onClick={toggleSidebar} className={cn('p-2 rounded-xl transition-colors', darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600')}>
                <Menu size={20} />
              </button>
            )}
            <SearchBar />
            {firebaseSync && (
              <SyncButton
                syncStatus={firebaseSync.syncStatus}
                lastSyncTime={firebaseSync.lastSyncTime}
                isConfigured={firebaseSync.isConfigured}
                isOnline={firebaseSync.isOnline}
                syncNow={firebaseSync.syncNow}
                pullFromCloud={firebaseSync.pullFromCloud}
                enableRealtime={firebaseSync.enableRealtime}
                disableRealtime={firebaseSync.disableRealtime}
                isRealtimeEnabled={firebaseSync.isRealtimeEnabled}
                syncError={firebaseSync.syncError}
                pendingChanges={firebaseSync.pendingChanges}
                darkMode={darkMode}
                onOpenSettings={onOpenSettings}
              />
            )}
            <CommandBar onOpenSettings={onOpenSettings} onOpenShortcuts={onOpenShortcuts} />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{getIcon()}</span>
                <div>
                  <h1 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-gray-900')}>{getTitle()}</h1>
                  <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                    {totalItems} item{totalItems !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              
              {/* Workspace tabs */}
              {['all', 'notes', 'tasks', 'page'].includes(currentView) && (
                <div className="hidden sm:flex items-center gap-1 ml-2 border-l border-gray-300 dark:border-gray-700 pl-4">
                  <button
                    onClick={() => setActiveWorkspace('all')}
                    className={cn(
                      'px-3 py-1.5 text-xs font-medium rounded-lg transition-all',
                      activeWorkspace === 'all'
                        ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                    )}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setActiveWorkspace('personal')}
                    className={cn(
                      'px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5',
                      activeWorkspace === 'personal'
                        ? 'bg-purple-500 text-white'
                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                    )}
                  >
                    <User size={12} />
                    Personal
                  </button>
                  <button
                    onClick={() => setActiveWorkspace('work')}
                    className={cn(
                      'px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5',
                      activeWorkspace === 'work'
                        ? 'bg-blue-500 text-white'
                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                    )}
                  >
                    <Briefcase size={12} />
                    Work
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Sort button */}
              <div className="relative">
                <button onClick={() => setShowSortMenu(!showSortMenu)} className={cn('p-2.5 rounded-xl transition-colors', darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600')}>
                  <ArrowUpDown size={18} />
                </button>
                {showSortMenu && (
                  <div className={cn('absolute right-0 top-full mt-2 w-44 rounded-xl shadow-xl z-20 py-1 overflow-hidden', darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200')}>
                    {(['recent', 'alphabetical', 'created', 'priority', 'dueDate'] as const).map(type => (
                      <button
                        key={type}
                        onClick={() => { setSortBy(type); setShowSortMenu(false); }}
                        className={cn('w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors', sortBy === type ? 'bg-indigo-500/20 text-indigo-400' : darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50')}
                      >
                        {type === 'recent' && 'Most Recent'}
                        {type === 'alphabetical' && 'Alphabetical'}
                        {type === 'created' && 'Date Created'}
                        {type === 'priority' && 'Priority'}
                        {type === 'dueDate' && 'Due Date'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Layout toggle */}
              <div className="flex items-center border rounded-xl overflow-hidden dark:border-slate-700">
                <button 
                  onClick={() => setLayout('grid')} 
                  className={cn(
                    'p-2 transition-colors',
                    layout === 'grid' 
                      ? 'bg-indigo-500 text-white' 
                      : darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                  )}
                  title="Grid view"
                >
                  <Grid3X3 size={16} />
                </button>
                <button 
                  onClick={() => setLayout('list')} 
                  className={cn(
                    'p-2 transition-colors',
                    layout === 'list' 
                      ? 'bg-indigo-500 text-white' 
                      : darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                  )}
                  title="List view"
                >
                  <List size={16} />
                </button>
                <button 
                  onClick={() => setLayout('compact')} 
                  className={cn(
                    'p-2 transition-colors',
                    layout === 'compact' 
                      ? 'bg-indigo-500 text-white' 
                      : darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                  )}
                  title="Compact view (like Google Tasks)"
                >
                  <LayoutList size={16} />
                </button>
              </div>

              {/* Create buttons */}
              {showNotes && currentView !== 'archive' && (
                <button onClick={handleCreateNote} className={cn('inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40')}>
                  <Plus size={16} />
                  <span className="hidden sm:inline">Note</span>
                </button>
              )}
              {showTasks && currentView !== 'archive' && (
                <button onClick={handleCreateTask} className={cn('inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40')}>
                  <Plus size={16} />
                  <span className="hidden sm:inline">Task</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
        {totalItems === 0 ? (
          <div className={cn('flex flex-col items-center justify-center py-20', darkMode ? 'text-gray-400' : 'text-gray-500')}>
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mb-6">
              {currentView === 'favorites' ? <Star size={40} className="text-amber-400" /> :
               currentView === 'archive' ? <Archive size={40} className="text-slate-400" /> :
               <Sparkles size={40} className="text-indigo-400" />}
            </div>
            <h2 className={cn('text-xl font-semibold mb-2', darkMode ? 'text-white' : 'text-gray-900')}>
              {currentView === 'favorites' ? 'No favorites yet' :
               currentView === 'archive' ? 'Archive is empty' :
               currentView === 'page' ? 'This page is empty' : 'Nothing here yet'}
            </h2>
            <p className="text-center max-w-sm mb-6">
              {currentView === 'favorites' && 'Star notes and tasks to add them to favorites.'}
              {currentView === 'archive' && 'Archived items will appear here.'}
              {currentView === 'notes' && 'Create your first note to get started.'}
              {currentView === 'tasks' && 'Create your first task to get organized.'}
              {(currentView === 'all' || currentView === 'page') && 'Start by creating a note or task.'}
            </p>
            {currentView !== 'favorites' && currentView !== 'archive' && (
              <div className="flex gap-3">
                {showNotes && (
                  <button onClick={handleCreateNote} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg">
                    <FileText size={16} />
                    New Note
                  </button>
                )}
                {showTasks && (
                  <button onClick={handleCreateTask} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg">
                    <CheckSquare size={16} />
                    New Task
                  </button>
                )}
              </div>
            )}
          </div>
        ) : layout === 'compact' ? (
          <CompactListView 
            notes={filteredNotes}
            tasks={filteredTasks}
            onEditNote={(note) => setEditingNote(note)}
            onEditTask={(task) => setEditingTask(task)}
          />
        ) : (
          <div className="space-y-8">
            {/* Notes Section */}
            {showNotes && filteredNotes.length > 0 && (
              <section>
                {currentView !== 'notes' && (
                  <div className="flex items-center gap-2 mb-4">
                    <FileText size={18} className="text-amber-400" />
                    <h2 className={cn('font-semibold', darkMode ? 'text-white' : 'text-gray-900')}>Notes</h2>
                    <span className={cn('text-sm px-2 py-0.5 rounded-full', darkMode ? 'bg-slate-800 text-gray-400' : 'bg-gray-200 text-gray-600')}>
                      {filteredNotes.length}
                    </span>
                  </div>
                )}
                <div className={cn(layout === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' : 'space-y-3')}>
                  {filteredNotes.map(note => (
                    <NoteCard key={note.id} note={note} onEdit={() => setEditingNote(note)} />
                  ))}
                </div>
              </section>
            )}

            {/* Tasks Section */}
            {showTasks && filteredTasks.length > 0 && (
              <section>
                {currentView !== 'tasks' && (
                  <div className="flex items-center gap-2 mb-4">
                    <CheckSquare size={18} className="text-emerald-400" />
                    <h2 className={cn('font-semibold', darkMode ? 'text-white' : 'text-gray-900')}>Tasks</h2>
                    <span className={cn('text-sm px-2 py-0.5 rounded-full', darkMode ? 'bg-slate-800 text-gray-400' : 'bg-gray-200 text-gray-600')}>
                      {filteredTasks.filter(t => !t.isCompleted).length}/{filteredTasks.length}
                    </span>
                  </div>
                )}
                <div className={cn(layout === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3')}>
                  {filteredTasks.map(task => (
                    <TaskCard key={task.id} task={task} onEdit={() => setEditingTask(task)} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Editors */}
      {editingNote && <NoteEditor note={editingNote} onClose={() => setEditingNote(null)} />}
      {editingTask && <TaskEditor task={editingTask} onClose={() => setEditingTask(null)} />}
    </div>
  );
}
