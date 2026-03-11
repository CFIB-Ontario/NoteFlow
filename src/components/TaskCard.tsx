import { useState, useRef, useEffect } from 'react';
import {
  Circle,
  CheckCircle2,
  Trash2,
  Link,
  MoreHorizontal,
  Calendar,
  Flag,
  Plus,
  ChevronDown,
  ChevronRight,
  FileText,
  Unlink,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import type { Task } from '../types';
import { format, isToday, isTomorrow, isPast, addDays } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-blue-400',
  medium: 'text-amber-400',
  high: 'text-orange-400',
  urgent: 'text-red-500',
};

const PRIORITY_BG: Record<string, string> = {
  low: 'bg-blue-500/10',
  medium: 'bg-amber-500/10',
  high: 'bg-orange-500/10',
  urgent: 'bg-red-500/10',
};

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const {
    notes,
    darkMode,
    updateTask,
    deleteTask,
    toggleTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    linkNoteToTask,
    unlinkNoteFromTask,
    getNoteById,
    getTaskById,
  } = useApp();

  const [showMenu, setShowMenu] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(true);
  const [newSubtask, setNewSubtask] = useState('');
  const [showAddSubtask, setShowAddSubtask] = useState(false);
  const [showLinkMenu, setShowLinkMenu] = useState(false);
  const [linkSearch, setLinkSearch] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
        setShowLinkMenu(false);
        setShowDatePicker(false);
        setShowPriorityMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const linkedNotes = task.linkedNoteIds.map(id => getNoteById(id)).filter(Boolean);
  const linkedTasks = task.linkedTaskIds.map(id => getTaskById(id)).filter(Boolean);
  const totalLinks = linkedNotes.length + linkedTasks.length;

  const availableNotes = notes.filter(n =>
    !task.linkedNoteIds.includes(n.id) &&
    (n.title.toLowerCase().includes(linkSearch.toLowerCase()) ||
     n.content.toLowerCase().includes(linkSearch.toLowerCase()))
  );

  const completedSubtasks = task.subtasks.filter(st => st.isCompleted).length;

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      addSubtask(task.id, newSubtask.trim());
      setNewSubtask('');
      setShowAddSubtask(false);
    }
  };

  const getDueDateLabel = () => {
    if (!task.dueDate) return null;
    const date = new Date(task.dueDate);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM d');
  };

  const isDueDatePast = task.dueDate && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate)) && !task.isCompleted;

  return (
    <div
      className={cn(
        'group relative rounded-2xl p-4 transition-all duration-300',
        'hover:shadow-lg',
        darkMode ? 'bg-slate-800/80' : 'bg-white',
        task.isCompleted && 'opacity-60'
      )}
    >
      {/* Main content */}
      <div className="flex items-start gap-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleTask(task.id);
          }}
          className={cn(
            'mt-0.5 flex-shrink-0 transition-all duration-300',
            task.isCompleted ? 'text-emerald-400' : darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
          )}
        >
          {task.isCompleted ? (
            <CheckCircle2 size={22} className="fill-emerald-400/20" />
          ) : (
            <Circle size={22} />
          )}
        </button>

        <div className="flex-1 min-w-0" onClick={onEdit}>
          <div className="flex items-start justify-between gap-2 cursor-pointer">
            <div className="flex-1 min-w-0">
              <h3 className={cn(
                'font-medium',
                task.isCompleted && 'line-through',
                darkMode ? 'text-white' : 'text-gray-900'
              )}>
                {task.title || 'Untitled task'}
              </h3>
              {task.description && (
                <p className={cn(
                  'text-sm mt-1 line-clamp-2',
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                )}>
                  {task.description}
                </p>
              )}
            </div>

            {/* Menu button */}
            <div
              ref={menuRef}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowMenu(!showMenu)}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  darkMode ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                )}
              >
                <MoreHorizontal size={16} />
              </button>

              {/* Dropdown menu */}
              {showMenu && (
                <div className={cn(
                  'absolute right-4 top-12 w-48 rounded-xl shadow-xl z-20 py-1 overflow-hidden',
                  darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                )}>
                  <button
                    onClick={() => {
                      setShowDatePicker(!showDatePicker);
                      setShowPriorityMenu(false);
                      setShowLinkMenu(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    <Calendar size={16} />
                    Set due date
                  </button>

                  <button
                    onClick={() => {
                      setShowPriorityMenu(!showPriorityMenu);
                      setShowDatePicker(false);
                      setShowLinkMenu(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    <Flag size={16} />
                    Set priority
                  </button>

                  <button
                    onClick={() => {
                      setShowLinkMenu(!showLinkMenu);
                      setShowDatePicker(false);
                      setShowPriorityMenu(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    <Link size={16} />
                    Link to note
                  </button>

                  <div className={cn(
                    'my-1 border-t',
                    darkMode ? 'border-slate-700' : 'border-gray-200'
                  )} />

                  <button
                    onClick={() => {
                      deleteTask(task.id);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              )}

              {/* Date picker */}
              {showDatePicker && (
                <div className={cn(
                  'absolute right-4 top-12 w-48 rounded-xl shadow-xl z-20 py-1 overflow-hidden',
                  darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                )}>
                  <button
                    onClick={() => {
                      updateTask(task.id, { dueDate: Date.now() });
                      setShowDatePicker(false);
                      setShowMenu(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => {
                      updateTask(task.id, { dueDate: addDays(new Date(), 1).getTime() });
                      setShowDatePicker(false);
                      setShowMenu(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    Tomorrow
                  </button>
                  <button
                    onClick={() => {
                      updateTask(task.id, { dueDate: addDays(new Date(), 7).getTime() });
                      setShowDatePicker(false);
                      setShowMenu(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    Next week
                  </button>
                  {task.dueDate && (
                    <button
                      onClick={() => {
                        updateTask(task.id, { dueDate: null });
                        setShowDatePicker(false);
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      Remove date
                    </button>
                  )}
                </div>
              )}

              {/* Priority menu */}
              {showPriorityMenu && (
                <div className={cn(
                  'absolute right-4 top-12 w-40 rounded-xl shadow-xl z-20 py-1 overflow-hidden',
                  darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                )}>
                  {(['low', 'medium', 'high', 'urgent'] as const).map(priority => (
                    <button
                      key={priority}
                      onClick={() => {
                        updateTask(task.id, { priority });
                        setShowPriorityMenu(false);
                        setShowMenu(false);
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors capitalize',
                        darkMode ? 'hover:bg-slate-700' : 'hover:bg-gray-50',
                        PRIORITY_COLORS[priority]
                      )}
                    >
                      <Flag size={14} />
                      {priority}
                    </button>
                  ))}
                </div>
              )}

              {/* Link menu */}
              {showLinkMenu && (
                <div className={cn(
                  'absolute right-4 top-12 w-72 rounded-xl shadow-xl z-20 overflow-hidden',
                  darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                )}>
                  <div className="p-3">
                    <input
                      type="text"
                      value={linkSearch}
                      onChange={(e) => setLinkSearch(e.target.value)}
                      placeholder="Search notes..."
                      className={cn(
                        'w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500',
                        darkMode
                          ? 'bg-slate-900 border-slate-600 text-white placeholder-gray-500'
                          : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                      )}
                    />
                  </div>

                  {/* Current links */}
                  {linkedNotes.length > 0 && (
                    <div className={cn(
                      'px-3 pb-2 border-b',
                      darkMode ? 'border-slate-700' : 'border-gray-200'
                    )}>
                      <div className={cn(
                        'text-xs font-semibold uppercase tracking-wider mb-2',
                        darkMode ? 'text-gray-500' : 'text-gray-400'
                      )}>
                        Linked notes
                      </div>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {linkedNotes.map(n => n && (
                          <div
                            key={n.id}
                            className={cn(
                              'flex items-center justify-between px-2 py-1.5 rounded-lg',
                              darkMode ? 'bg-slate-900/50' : 'bg-gray-50'
                            )}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText size={14} className="text-amber-400 flex-shrink-0" />
                              <span className={cn(
                                'text-sm truncate',
                                darkMode ? 'text-gray-300' : 'text-gray-700'
                              )}>
                                {n.title || 'Untitled'}
                              </span>
                            </div>
                            <button
                              onClick={() => unlinkNoteFromTask(n.id, task.id)}
                              className="p-1 hover:bg-red-500/20 rounded text-red-400"
                            >
                              <Unlink size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="max-h-48 overflow-y-auto p-2">
                    {availableNotes.length > 0 ? (
                      availableNotes.slice(0, 8).map(n => (
                        <button
                          key={n.id}
                          onClick={() => {
                            linkNoteToTask(n.id, task.id);
                            setLinkSearch('');
                          }}
                          className={cn(
                            'w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left transition-colors',
                            darkMode ? 'hover:bg-slate-700' : 'hover:bg-gray-50'
                          )}
                        >
                          <FileText size={14} className="text-amber-400" />
                          <span className={cn(
                            'text-sm truncate',
                            darkMode ? 'text-gray-300' : 'text-gray-700'
                          )}>
                            {n.title || 'Untitled'}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className={cn(
                        'p-4 text-center text-sm',
                        darkMode ? 'text-gray-500' : 'text-gray-400'
                      )}>
                        No notes available
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Metadata badges */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {task.dueDate && (
              <span className={cn(
                'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full',
                isDueDatePast
                  ? 'bg-red-500/10 text-red-400'
                  : darkMode
                    ? 'bg-slate-700 text-gray-300'
                    : 'bg-gray-100 text-gray-600'
              )}>
                <Calendar size={12} />
                {getDueDateLabel()}
              </span>
            )}

            <span className={cn(
              'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full capitalize',
              PRIORITY_BG[task.priority],
              PRIORITY_COLORS[task.priority]
            )}>
              <Flag size={12} />
              {task.priority}
            </span>

            {totalLinks > 0 && (
              <span className={cn(
                'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full',
                darkMode ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'
              )}>
                <Link size={10} />
                {totalLinks}
              </span>
            )}
          </div>

          {/* Subtasks */}
          {task.subtasks.length > 0 && (
            <div className="mt-3" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setShowSubtasks(!showSubtasks)}
                className={cn(
                  'flex items-center gap-2 text-sm mb-2',
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                )}
              >
                {showSubtasks ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                {completedSubtasks}/{task.subtasks.length} subtasks
              </button>

              {showSubtasks && (
                <div className="space-y-1.5 ml-1">
                  {task.subtasks.map(subtask => (
                    <div
                      key={subtask.id}
                      className="flex items-center gap-2 group/subtask"
                    >
                      <button
                        onClick={() => toggleSubtask(task.id, subtask.id)}
                        className={cn(
                          'flex-shrink-0',
                          subtask.isCompleted ? 'text-emerald-400' : darkMode ? 'text-gray-500' : 'text-gray-400'
                        )}
                      >
                        {subtask.isCompleted ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <Circle size={16} />
                        )}
                      </button>
                      <span className={cn(
                        'flex-1 text-sm',
                        subtask.isCompleted && 'line-through opacity-50',
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      )}>
                        {subtask.title}
                      </span>
                      <button
                        onClick={() => deleteSubtask(task.id, subtask.id)}
                        className={cn(
                          'opacity-0 group-hover/subtask:opacity-100 p-1 rounded hover:bg-red-500/20 text-red-400 transition-opacity'
                        )}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Add subtask */}
          <div className="mt-3" onClick={(e) => e.stopPropagation()}>
            {showAddSubtask ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddSubtask();
                    if (e.key === 'Escape') {
                      setShowAddSubtask(false);
                      setNewSubtask('');
                    }
                  }}
                  placeholder="Add subtask..."
                  className={cn(
                    'flex-1 px-2 py-1 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500',
                    darkMode
                      ? 'bg-slate-900 text-white placeholder-gray-500'
                      : 'bg-gray-50 text-gray-900 placeholder-gray-400'
                  )}
                  autoFocus
                />
                <button
                  onClick={() => {
                    setShowAddSubtask(false);
                    setNewSubtask('');
                  }}
                  className={cn(
                    'p-1 rounded',
                    darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                  )}
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddSubtask(true)}
                className={cn(
                  'flex items-center gap-2 text-sm',
                  darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
                )}
              >
                <Plus size={14} />
                Add subtask
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
