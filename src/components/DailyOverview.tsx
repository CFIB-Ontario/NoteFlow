import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Note, Task } from '../types';
import {
  Briefcase,
  User,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  AlertOctagon,
  Star,
  StickyNote,
  Calendar,
  ChevronRight,
  ChevronDown,
  Plus,
  Zap,
  Sun,
  Moon,
  Coffee
} from 'lucide-react';

interface DailyOverviewProps {
  onEditNote: (note: Note) => void;
  onEditTask: (task: Task) => void;
}

export const DailyOverview: React.FC<DailyOverviewProps> = ({ onEditNote, onEditTask }) => {
  const { notes, tasks, toggleTask, addTaskWithData, createNote, updateNote, darkMode } = useApp();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    workTasks: true,
    personalTasks: true,
    workNotes: true,
    personalNotes: true,
    overdue: true,
    upcoming: true
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  // Filter active items (not archived)
  const activeNotes = notes.filter(n => !n.isArchived);
  const activeTasks = tasks.filter(t => !t.isArchived);

  // Work items
  const workTasks = activeTasks.filter(t => t.workspaceCategory === 'work' && !t.isCompleted);
  const workNotes = activeNotes.filter(n => n.category === 'work');

  // Personal items
  const personalTasks = activeTasks.filter(t => t.workspaceCategory === 'personal' && !t.isCompleted);
  const personalNotes = activeNotes.filter(n => n.category === 'personal');

  // Overdue tasks
  const overdueTasks = activeTasks.filter(t => {
    if (!t.dueDate || t.isCompleted) return false;
    const due = new Date(t.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  });

  // Today's tasks
  const todayTasks = activeTasks.filter(t => {
    if (!t.dueDate || t.isCompleted) return false;
    const due = new Date(t.dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() === today.getTime();
  });

  // Tomorrow's tasks
  const tomorrowTasks = activeTasks.filter(t => {
    if (!t.dueDate || t.isCompleted) return false;
    const due = new Date(t.dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() === tomorrow.getTime();
  });

  // This week's tasks (excluding today and tomorrow)
  const thisWeekTasks = activeTasks.filter(t => {
    if (!t.dueDate || t.isCompleted) return false;
    const due = new Date(t.dueDate);
    due.setHours(0, 0, 0, 0);
    return due > tomorrow && due <= nextWeek;
  });

  // Recent notes (last 24 hours)
  const recentNotes = activeNotes.filter(n => {
    const updated = new Date(n.updatedAt);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return updated >= dayAgo;
  }).sort((a, b) => b.updatedAt - a.updatedAt);

  // Pinned notes
  const pinnedNotes = activeNotes.filter(n => n.isPinned);

  // Favorite items
  const favoriteNotes = activeNotes.filter(n => n.isFavorite);
  const favoriteTasks = activeTasks.filter(t => t.isFavorite && !t.isCompleted);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleCreateTask = (workspace: 'work' | 'personal') => {
    const task = addTaskWithData({
      title: '',
      workspaceCategory: workspace,
      priority: 'medium',
      dueDate: Date.now(),
      kanbanColumnId: 'backlog'
    });
    onEditTask(task);
  };

  const handleCreateNote = (workspace: 'work' | 'personal') => {
    const note = createNote();
    updateNote(note.id, { 
      title: '',
      category: workspace 
    });
    // Get the updated note
    setTimeout(() => {
      const updatedNote = notes.find(n => n.id === note.id) || { ...note, category: workspace };
      onEditNote(updatedNote as Note);
    }, 50);
  };

  const getPriorityIcon = (priority: Task['priority']) => {
    switch (priority) {
      case 'urgent':
        return <AlertOctagon className="w-3.5 h-3.5 text-red-500" />;
      case 'high':
        return <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />;
      case 'medium':
        return <Zap className="w-3.5 h-3.5 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good Morning', icon: Coffee };
    if (hour < 17) return { text: 'Good Afternoon', icon: Sun };
    return { text: 'Good Evening', icon: Moon };
  };

  const greeting = getGreeting();
  const GreetingIcon = greeting.icon;

  // Text color classes based on dark mode
  const textPrimary = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-300' : 'text-gray-600';
  const textMuted = darkMode ? 'text-gray-400' : 'text-gray-500';

  const TaskItem: React.FC<{ task: Task; compact?: boolean }> = ({ task, compact = false }) => (
    <div
      className={`flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 
                  cursor-pointer transition-all group ${compact ? 'py-1.5' : ''}`}
      onClick={() => onEditTask(task)}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleTask(task.id);
        }}
        className="flex-shrink-0"
      >
        {task.isCompleted ? (
          <CheckCircle2 className="w-4 h-4 text-green-500" />
        ) : (
          <Circle className={`w-4 h-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'} group-hover:text-blue-500`} />
        )}
      </button>
      {getPriorityIcon(task.priority)}
      <span className={`flex-1 text-sm truncate ${task.isCompleted ? 'line-through text-gray-500' : textPrimary}`}>
        {task.title || 'Untitled task'}
      </span>
      {task.workspaceCategory === 'work' ? (
        <Briefcase className="w-3 h-3 text-blue-500 opacity-60" />
      ) : (
        <User className="w-3 h-3 text-purple-500 opacity-60" />
      )}
      {task.dueDate && (
        <span className={`text-xs ${textMuted}`}>
          {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
      )}
    </div>
  );

  const NoteItem: React.FC<{ note: Note }> = ({ note }) => (
    <div
      className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 
                 cursor-pointer transition-all group"
      onClick={() => onEditNote(note)}
      style={{ borderLeft: `3px solid ${note.color}` }}
    >
      <StickyNote className={`w-4 h-4 ${textMuted} flex-shrink-0`} />
      <span className={`flex-1 text-sm truncate ${textPrimary}`}>{note.title || 'Untitled note'}</span>
      {note.category === 'work' ? (
        <Briefcase className="w-3 h-3 text-blue-500 opacity-60" />
      ) : (
        <User className="w-3 h-3 text-purple-500 opacity-60" />
      )}
      {note.isPinned && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
      <span className={`text-xs ${textMuted}`}>
        {new Date(note.updatedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
      </span>
    </div>
  );

  const SectionHeader: React.FC<{ 
    title: string; 
    count: number; 
    section: string; 
    icon: React.ReactNode;
    color?: string;
  }> = ({ title, count, section, icon, color = textSecondary }) => (
    <button
      onClick={() => toggleSection(section)}
      className="flex items-center gap-2 w-full p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-all"
    >
      {expandedSections[section] ? (
        <ChevronDown className={`w-4 h-4 ${textMuted}`} />
      ) : (
        <ChevronRight className={`w-4 h-4 ${textMuted}`} />
      )}
      <span className={color}>{icon}</span>
      <span className={`font-medium text-sm ${textPrimary}`}>{title}</span>
      <span className={`text-xs ${darkMode ? 'text-gray-300 bg-gray-700' : 'text-gray-600 bg-gray-200'} px-1.5 py-0.5 rounded-full`}>
        {count}
      </span>
    </button>
  );

  const completedToday = activeTasks.filter(t => {
    if (!t.isCompleted || !t.completedAt) return false;
    const completed = new Date(t.completedAt);
    completed.setHours(0, 0, 0, 0);
    return completed.getTime() === today.getTime();
  }).length;

  const totalTodayTasks = todayTasks.length + completedToday;
  const progressPercent = totalTodayTasks > 0 ? (completedToday / totalTodayTasks) * 100 : 0;

  return (
    <div className="h-full overflow-auto p-4 md:p-6">
      {/* Header with greeting and stats */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <GreetingIcon className="w-8 h-8 text-yellow-500" />
          <div>
            <h1 className={`text-2xl font-bold ${textPrimary}`}>{greeting.text}</h1>
            <p className={`text-sm ${textMuted}`}>
              {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Today's Progress */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-4 text-white mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium">Today's Progress</span>
            <span className="text-sm opacity-90">{completedToday}/{totalTodayTasks} tasks</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className={`rounded-xl p-3 border ${darkMode ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center gap-2 text-red-500 mb-1">
              <AlertOctagon className="w-4 h-4" />
              <span className="text-xs font-medium">Overdue</span>
            </div>
            <span className="text-2xl font-bold text-red-500">{overdueTasks.length}</span>
          </div>
          <div className={`rounded-xl p-3 border ${darkMode ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
            <div className="flex items-center gap-2 text-blue-500 mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-xs font-medium">Today</span>
            </div>
            <span className="text-2xl font-bold text-blue-500">{todayTasks.length}</span>
          </div>
          <div className={`rounded-xl p-3 border ${darkMode ? 'bg-purple-900/20 border-purple-800' : 'bg-purple-50 border-purple-200'}`}>
            <div className="flex items-center gap-2 text-purple-500 mb-1">
              <Briefcase className="w-4 h-4" />
              <span className="text-xs font-medium">Work</span>
            </div>
            <span className="text-2xl font-bold text-purple-500">{workTasks.length}</span>
          </div>
          <div className={`rounded-xl p-3 border ${darkMode ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'}`}>
            <div className="flex items-center gap-2 text-green-500 mb-1">
              <User className="w-4 h-4" />
              <span className="text-xs font-medium">Personal</span>
            </div>
            <span className="text-2xl font-bold text-green-500">{personalTasks.length}</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column - Tasks */}
        <div className="space-y-4">
          {/* Overdue Tasks */}
          {overdueTasks.length > 0 && (
            <div className={`rounded-xl p-3 border ${darkMode ? 'bg-red-900/10 border-red-800' : 'bg-red-50 border-red-200'}`}>
              <SectionHeader
                title="Overdue"
                count={overdueTasks.length}
                section="overdue"
                icon={<AlertOctagon className="w-4 h-4" />}
                color="text-red-500"
              />
              {expandedSections.overdue && (
                <div className="mt-2 space-y-1">
                  {overdueTasks.slice(0, 5).map(task => (
                    <TaskItem key={task.id} task={task} compact />
                  ))}
                  {overdueTasks.length > 5 && (
                    <p className="text-xs text-red-500 pl-8">+{overdueTasks.length - 5} more</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Work Tasks */}
          <div className={`rounded-xl p-3 border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <SectionHeader
                title="Work Tasks"
                count={workTasks.length}
                section="workTasks"
                icon={<Briefcase className="w-4 h-4" />}
                color="text-blue-500"
              />
              <button
                onClick={() => handleCreateTask('work')}
                className={`p-1.5 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                title="Add work task"
              >
                <Plus className={`w-4 h-4 ${textMuted}`} />
              </button>
            </div>
            {expandedSections.workTasks && (
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {workTasks.length === 0 ? (
                  <p className={`text-sm ${textMuted} pl-8 py-2`}>No work tasks</p>
                ) : (
                  workTasks.slice(0, 8).map(task => (
                    <TaskItem key={task.id} task={task} compact />
                  ))
                )}
                {workTasks.length > 8 && (
                  <p className={`text-xs ${textMuted} pl-8`}>+{workTasks.length - 8} more</p>
                )}
              </div>
            )}
          </div>

          {/* Personal Tasks */}
          <div className={`rounded-xl p-3 border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <SectionHeader
                title="Personal Tasks"
                count={personalTasks.length}
                section="personalTasks"
                icon={<User className="w-4 h-4" />}
                color="text-purple-500"
              />
              <button
                onClick={() => handleCreateTask('personal')}
                className={`p-1.5 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                title="Add personal task"
              >
                <Plus className={`w-4 h-4 ${textMuted}`} />
              </button>
            </div>
            {expandedSections.personalTasks && (
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {personalTasks.length === 0 ? (
                  <p className={`text-sm ${textMuted} pl-8 py-2`}>No personal tasks</p>
                ) : (
                  personalTasks.slice(0, 8).map(task => (
                    <TaskItem key={task.id} task={task} compact />
                  ))
                )}
                {personalTasks.length > 8 && (
                  <p className={`text-xs ${textMuted} pl-8`}>+{personalTasks.length - 8} more</p>
                )}
              </div>
            )}
          </div>

          {/* Upcoming */}
          {(tomorrowTasks.length > 0 || thisWeekTasks.length > 0) && (
            <div className={`rounded-xl p-3 border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <SectionHeader
                title="Upcoming"
                count={tomorrowTasks.length + thisWeekTasks.length}
                section="upcoming"
                icon={<Clock className="w-4 h-4" />}
                color="text-purple-500"
              />
              {expandedSections.upcoming && (
                <div className="mt-2 space-y-2">
                  {tomorrowTasks.length > 0 && (
                    <div>
                      <p className={`text-xs font-medium ${textMuted} pl-8 mb-1`}>Tomorrow</p>
                      {tomorrowTasks.slice(0, 3).map(task => (
                        <TaskItem key={task.id} task={task} compact />
                      ))}
                    </div>
                  )}
                  {thisWeekTasks.length > 0 && (
                    <div>
                      <p className={`text-xs font-medium ${textMuted} pl-8 mb-1`}>This Week</p>
                      {thisWeekTasks.slice(0, 3).map(task => (
                        <TaskItem key={task.id} task={task} compact />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column - Notes */}
        <div className="space-y-4">
          {/* Favorites */}
          {(favoriteNotes.length > 0 || favoriteTasks.length > 0) && (
            <div className={`rounded-xl p-3 border ${darkMode ? 'bg-yellow-900/10 border-yellow-800' : 'bg-yellow-50 border-yellow-200'}`}>
              <div className="flex items-center gap-2 p-2">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className={`font-medium text-sm ${textPrimary}`}>Favorites</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${darkMode ? 'text-gray-300 bg-yellow-800' : 'text-gray-600 bg-yellow-200'}`}>
                  {favoriteNotes.length + favoriteTasks.length}
                </span>
              </div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {favoriteNotes.slice(0, 3).map(note => (
                  <NoteItem key={note.id} note={note} />
                ))}
                {favoriteTasks.slice(0, 3).map(task => (
                  <TaskItem key={task.id} task={task} compact />
                ))}
              </div>
            </div>
          )}

          {/* Work Notes */}
          <div className={`rounded-xl p-3 border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <SectionHeader
                title="Work Notes"
                count={workNotes.length}
                section="workNotes"
                icon={<Briefcase className="w-4 h-4" />}
                color="text-blue-500"
              />
              <button
                onClick={() => handleCreateNote('work')}
                className={`p-1.5 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                title="Add work note"
              >
                <Plus className={`w-4 h-4 ${textMuted}`} />
              </button>
            </div>
            {expandedSections.workNotes && (
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {workNotes.length === 0 ? (
                  <p className={`text-sm ${textMuted} pl-8 py-2`}>No work notes</p>
                ) : (
                  workNotes.slice(0, 6).map(note => (
                    <NoteItem key={note.id} note={note} />
                  ))
                )}
                {workNotes.length > 6 && (
                  <p className={`text-xs ${textMuted} pl-8`}>+{workNotes.length - 6} more</p>
                )}
              </div>
            )}
          </div>

          {/* Personal Notes */}
          <div className={`rounded-xl p-3 border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <SectionHeader
                title="Personal Notes"
                count={personalNotes.length}
                section="personalNotes"
                icon={<User className="w-4 h-4" />}
                color="text-purple-500"
              />
              <button
                onClick={() => handleCreateNote('personal')}
                className={`p-1.5 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                title="Add personal note"
              >
                <Plus className={`w-4 h-4 ${textMuted}`} />
              </button>
            </div>
            {expandedSections.personalNotes && (
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {personalNotes.length === 0 ? (
                  <p className={`text-sm ${textMuted} pl-8 py-2`}>No personal notes</p>
                ) : (
                  personalNotes.slice(0, 6).map(note => (
                    <NoteItem key={note.id} note={note} />
                  ))
                )}
                {personalNotes.length > 6 && (
                  <p className={`text-xs ${textMuted} pl-8`}>+{personalNotes.length - 6} more</p>
                )}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          {recentNotes.length > 0 && (
            <div className={`rounded-xl p-3 border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2 p-2">
                <Clock className={`w-4 h-4 ${textMuted}`} />
                <span className={`font-medium text-sm ${textPrimary}`}>Recent Activity</span>
                <span className={`text-xs ${textMuted}`}>Last 24h</span>
              </div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {recentNotes.slice(0, 5).map(note => (
                  <NoteItem key={note.id} note={note} />
                ))}
              </div>
            </div>
          )}

          {/* Pinned Notes */}
          {pinnedNotes.length > 0 && (
            <div className={`rounded-xl p-3 border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2 p-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className={`font-medium text-sm ${textPrimary}`}>Pinned</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${darkMode ? 'text-gray-300 bg-gray-700' : 'text-gray-600 bg-gray-200'}`}>
                  {pinnedNotes.length}
                </span>
              </div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {pinnedNotes.slice(0, 4).map(note => (
                  <NoteItem key={note.id} note={note} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
