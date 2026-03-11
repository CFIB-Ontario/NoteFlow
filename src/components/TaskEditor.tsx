import { useState, useEffect, useRef } from 'react';
import { X, Calendar, Flag, Link, Plus, Circle, CheckCircle2, FileText, Unlink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import type { Task } from '../types';
import { format, addDays } from 'date-fns';

interface TaskEditorProps {
  task: Task;
  onClose: () => void;
}

const PRIORITY_COLORS = {
  low: 'text-blue-400',
  medium: 'text-amber-400',
  high: 'text-red-400',
};

export function TaskEditor({ task, onClose }: TaskEditorProps) {
  const {
    notes,
    darkMode,
    updateTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    toggleTask,
    linkNoteToTask,
    unlinkNoteFromTask,
    getNoteById,
    getPageById,
  } = useApp();

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [newSubtask, setNewSubtask] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);
  const [showLinkMenu, setShowLinkMenu] = useState(false);
  const [linkSearch, setLinkSearch] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (title !== task.title || description !== task.description) {
        updateTask(task.id, { title, description });
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [title, description, task.id, task.title, task.description, updateTask]);

  const linkedNotes = task.linkedNoteIds.map(id => getNoteById(id)).filter(Boolean);
  const page = getPageById(task.pageId);

  const availableNotes = notes.filter(n =>
    !task.linkedNoteIds.includes(n.id) &&
    (n.title.toLowerCase().includes(linkSearch.toLowerCase()) ||
     n.content.toLowerCase().includes(linkSearch.toLowerCase()))
  );

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      addSubtask(task.id, newSubtask.trim());
      setNewSubtask('');
    }
  };

  const getDueDateLabel = () => {
    if (!task.dueDate) return 'Set due date';
    return format(new Date(task.dueDate), 'MMM d, yyyy');
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div
        className={cn(
          'w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden',
          darkMode ? 'bg-slate-800' : 'bg-white'
        )}
      >
        {/* Header */}
        <div className={cn(
          'flex items-center justify-between p-4 border-b',
          darkMode ? 'border-slate-700' : 'border-gray-200'
        )}>
          <div className="flex items-center gap-3">
            {page && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ backgroundColor: `${page.color}20`, color: page.color }}
              >
                {page.icon} {page.title}
              </span>
            )}
            <span className={cn(
              'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full capitalize',
              task.priority === 'high' && 'bg-red-500/20 text-red-400',
              task.priority === 'medium' && 'bg-amber-500/20 text-amber-400',
              task.priority === 'low' && 'bg-blue-500/20 text-blue-400'
            )}>
              <Flag size={10} />
              {task.priority}
            </span>
          </div>

          <button
            onClick={onClose}
            className={cn(
              'p-2 rounded-xl transition-colors',
              darkMode ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
            )}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Task checkbox and title */}
          <div className="flex items-start gap-4">
            <button
              onClick={() => toggleTask(task.id)}
              className={cn(
                'mt-1 flex-shrink-0 transition-all',
                task.isCompleted ? 'text-emerald-400' : darkMode ? 'text-gray-500' : 'text-gray-400'
              )}
            >
              {task.isCompleted ? (
                <CheckCircle2 size={28} className="fill-emerald-400/20" />
              ) : (
                <Circle size={28} />
              )}
            </button>

            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title..."
              className={cn(
                'flex-1 text-2xl font-bold bg-transparent focus:outline-none',
                task.isCompleted && 'line-through opacity-50',
                darkMode ? 'text-white placeholder-gray-500' : 'text-gray-800 placeholder-gray-400'
              )}
            />
          </div>

          {/* Description */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description..."
            className={cn(
              'w-full min-h-[100px] bg-transparent focus:outline-none resize-none text-base leading-relaxed',
              darkMode ? 'text-gray-300 placeholder-gray-500' : 'text-gray-600 placeholder-gray-400'
            )}
          />

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {/* Due date */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowDatePicker(!showDatePicker);
                  setShowPriorityMenu(false);
                  setShowLinkMenu(false);
                }}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors',
                  task.dueDate
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : darkMode
                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                <Calendar size={16} />
                {getDueDateLabel()}
              </button>

              {showDatePicker && (
                <div className={cn(
                  'absolute left-0 top-full mt-2 w-48 rounded-xl shadow-xl z-20 py-1 overflow-hidden',
                  darkMode ? 'bg-slate-700 border border-slate-600' : 'bg-white border border-gray-200'
                )}>
                  <button
                    onClick={() => {
                      updateTask(task.id, { dueDate: Date.now() });
                      setShowDatePicker(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-600' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => {
                      updateTask(task.id, { dueDate: addDays(new Date(), 1).getTime() });
                      setShowDatePicker(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-600' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    Tomorrow
                  </button>
                  <button
                    onClick={() => {
                      updateTask(task.id, { dueDate: addDays(new Date(), 7).getTime() });
                      setShowDatePicker(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      darkMode ? 'text-gray-300 hover:bg-slate-600' : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    Next week
                  </button>
                  {task.dueDate && (
                    <>
                      <div className={cn('border-t my-1', darkMode ? 'border-slate-600' : 'border-gray-200')} />
                      <button
                        onClick={() => {
                          updateTask(task.id, { dueDate: null });
                          setShowDatePicker(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        Remove date
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Priority */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowPriorityMenu(!showPriorityMenu);
                  setShowDatePicker(false);
                  setShowLinkMenu(false);
                }}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize',
                  task.priority === 'high' && 'bg-red-500/20 text-red-400',
                  task.priority === 'medium' && 'bg-amber-500/20 text-amber-400',
                  task.priority === 'low' && 'bg-blue-500/20 text-blue-400'
                )}
              >
                <Flag size={16} />
                {task.priority}
              </button>

              {showPriorityMenu && (
                <div className={cn(
                  'absolute left-0 top-full mt-2 w-40 rounded-xl shadow-xl z-20 py-1 overflow-hidden',
                  darkMode ? 'bg-slate-700 border border-slate-600' : 'bg-white border border-gray-200'
                )}>
                  {(['low', 'medium', 'high'] as const).map(priority => (
                    <button
                      key={priority}
                      onClick={() => {
                        updateTask(task.id, { priority });
                        setShowPriorityMenu(false);
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors capitalize',
                        darkMode ? 'hover:bg-slate-600' : 'hover:bg-gray-50',
                        PRIORITY_COLORS[priority]
                      )}
                    >
                      <Flag size={14} />
                      {priority}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Link */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowLinkMenu(!showLinkMenu);
                  setShowDatePicker(false);
                  setShowPriorityMenu(false);
                }}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors relative',
                  linkedNotes.length > 0
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : darkMode
                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                <Link size={16} />
                {linkedNotes.length > 0 ? `${linkedNotes.length} linked` : 'Link notes'}
              </button>

              {showLinkMenu && (
                <div className={cn(
                  'absolute left-0 top-full mt-2 w-80 rounded-xl shadow-xl z-20 overflow-hidden',
                  darkMode ? 'bg-slate-700 border border-slate-600' : 'bg-white border border-gray-200'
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
                          ? 'bg-slate-800 border-slate-600 text-white placeholder-gray-500'
                          : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                      )}
                    />
                  </div>

                  {linkedNotes.length > 0 && (
                    <div className={cn(
                      'px-3 pb-2 border-b',
                      darkMode ? 'border-slate-600' : 'border-gray-200'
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
                              darkMode ? 'bg-slate-800/50' : 'bg-gray-50'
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
                            darkMode ? 'hover:bg-slate-600' : 'hover:bg-gray-50'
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

          {/* Subtasks */}
          <div className={cn(
            'border-t pt-6',
            darkMode ? 'border-slate-700' : 'border-gray-200'
          )}>
            <h3 className={cn(
              'text-sm font-semibold uppercase tracking-wider mb-4',
              darkMode ? 'text-gray-400' : 'text-gray-500'
            )}>
              Subtasks ({task.subtasks.filter(s => s.isCompleted).length}/{task.subtasks.length})
            </h3>

            <div className="space-y-2">
              {task.subtasks.map(subtask => (
                <div
                  key={subtask.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl group',
                    darkMode ? 'bg-slate-900/50' : 'bg-gray-50'
                  )}
                >
                  <button
                    onClick={() => toggleSubtask(task.id, subtask.id)}
                    className={cn(
                      'flex-shrink-0 transition-colors',
                      subtask.isCompleted ? 'text-emerald-400' : darkMode ? 'text-gray-500' : 'text-gray-400'
                    )}
                  >
                    {subtask.isCompleted ? (
                      <CheckCircle2 size={20} />
                    ) : (
                      <Circle size={20} />
                    )}
                  </button>
                  <span className={cn(
                    'flex-1',
                    subtask.isCompleted && 'line-through opacity-50',
                    darkMode ? 'text-gray-200' : 'text-gray-700'
                  )}>
                    {subtask.title}
                  </span>
                  <button
                    onClick={() => deleteSubtask(task.id, subtask.id)}
                    className={cn(
                      'opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-red-400 transition-all'
                    )}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}

              {/* Add subtask input */}
              <div className={cn(
                'flex items-center gap-3 p-3 rounded-xl',
                darkMode ? 'bg-slate-900/30' : 'bg-gray-50/50'
              )}>
                <Plus size={20} className={darkMode ? 'text-gray-600' : 'text-gray-400'} />
                <input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddSubtask();
                  }}
                  placeholder="Add a subtask..."
                  className={cn(
                    'flex-1 bg-transparent focus:outline-none',
                    darkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                  )}
                />
                {newSubtask && (
                  <button
                    onClick={handleAddSubtask}
                    className="px-3 py-1 rounded-lg bg-indigo-500 text-white text-sm font-medium hover:bg-indigo-600 transition-colors"
                  >
                    Add
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
