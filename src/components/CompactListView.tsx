import React, { useState } from 'react';
import { Note, Task, WorkspaceCategory } from '../types';
import { useApp } from '../context/AppContext';
import { format, isToday, isTomorrow, isThisWeek, isPast } from 'date-fns';

interface CompactListViewProps {
  notes: Note[];
  tasks: Task[];
  onEditNote: (note: Note) => void;
  onEditTask: (task: Task) => void;
}

type TabType = 'all' | 'notes' | 'tasks';

export function CompactListView({ notes, tasks, onEditNote, onEditTask }: CompactListViewProps) {
  const { toggleTask, reorderNotes, reorderTasks, activeWorkspace, setActiveWorkspace, darkMode } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [draggedItem, setDraggedItem] = useState<{ type: 'note' | 'task'; id: string } | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  
  // Filter by workspace
  const filteredNotes = activeWorkspace === 'all' 
    ? notes 
    : notes.filter(n => n.category === activeWorkspace);
  
  const filteredTasks = activeWorkspace === 'all'
    ? tasks
    : tasks.filter(t => t.workspaceCategory === activeWorkspace);

  // Sort items by order and then by date
  const sortedNotes = [...filteredNotes].sort((a, b) => (a.order || 0) - (b.order || 0));
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    // Incomplete tasks first
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    // Then by order
    return (a.order || 0) - (b.order || 0);
  });

  const formatDueDate = (timestamp: number | null) => {
    if (!timestamp) return null;
    const date = new Date(timestamp);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    if (isThisWeek(date)) return format(date, 'EEE');
    return format(date, 'MMM d');
  };

  const getDueDateColor = (timestamp: number | null, isCompleted: boolean) => {
    if (!timestamp || isCompleted) return 'text-gray-400';
    const date = new Date(timestamp);
    if (isPast(date) && !isToday(date)) return 'text-red-500';
    if (isToday(date)) return 'text-orange-500';
    return 'text-gray-500';
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isThisWeek(date)) return format(date, 'EEE h:mm a');
    return format(date, 'MMM d, h:mm a');
  };

  const handleDragStart = (type: 'note' | 'task', id: string) => {
    setDraggedItem({ type, id });
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    setDragOverId(id);
  };

  const handleDrop = (type: 'note' | 'task', targetId: string) => {
    if (!draggedItem || draggedItem.type !== type) {
      setDraggedItem(null);
      setDragOverId(null);
      return;
    }

    const items = type === 'note' ? sortedNotes : sortedTasks;
    const itemIds = items.map(i => i.id);
    const draggedIndex = itemIds.indexOf(draggedItem.id);
    const targetIndex = itemIds.indexOf(targetId);
    
    if (draggedIndex !== -1 && targetIndex !== -1 && draggedIndex !== targetIndex) {
      const newOrder = [...itemIds];
      const [removed] = newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, removed);
      
      if (type === 'note') {
        reorderNotes(newOrder);
      } else {
        reorderTasks(newOrder);
      }
    }

    setDraggedItem(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverId(null);
  };

  const workspaceColors: Record<WorkspaceCategory, string> = {
    personal: 'bg-purple-500',
    work: 'bg-blue-500'
  };

  const renderNoteItem = (note: Note) => (
    <div
      key={note.id}
      draggable
      onDragStart={() => handleDragStart('note', note.id)}
      onDragOver={(e) => handleDragOver(e, note.id)}
      onDrop={() => handleDrop('note', note.id)}
      onDragEnd={handleDragEnd}
      onClick={() => onEditNote(note)}
      className={`
        flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer
        hover:bg-gray-100 dark:hover:bg-slate-800/80 transition-all
        ${draggedItem?.id === note.id ? 'opacity-50' : ''}
        ${dragOverId === note.id && draggedItem?.type === 'note' ? 'ring-2 ring-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : ''}
      `}
    >
      {/* Drag handle */}
      <div className="cursor-grab active:cursor-grabbing text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
        </svg>
      </div>

      {/* Color indicator */}
      <div 
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: note.color !== '#ffffff' && note.color !== '#1f2937' ? note.color : '#6366f1' }}
      />
      
      {/* Workspace badge */}
      <div className={`w-1.5 h-4 rounded-full ${workspaceColors[note.category]} flex-shrink-0`} />
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium truncate ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            {note.title || 'Untitled note'}
          </span>
          {note.isPinned && (
            <span className="text-yellow-500 text-xs">📌</span>
          )}
          {note.isFavorite && (
            <span className="text-red-500 text-xs">❤️</span>
          )}
          {note.linkedNoteIds.length > 0 || note.linkedTaskIds.length > 0 ? (
            <span className="text-xs text-gray-400 dark:text-gray-500">🔗{note.linkedNoteIds.length + note.linkedTaskIds.length}</span>
          ) : null}
        </div>
        {note.content && (
          <p className={`text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {note.content.slice(0, 60)}
          </p>
        )}
      </div>

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="flex gap-1 flex-shrink-0">
          <span className={`text-xs px-1.5 py-0.5 rounded ${darkMode ? 'bg-slate-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
            {note.tags.length}
          </span>
        </div>
      )}

      {/* Timestamp */}
      <span className={`text-xs flex-shrink-0 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
        {formatTimestamp(note.updatedAt)}
      </span>
    </div>
  );

  const renderTaskItem = (task: Task) => (
    <div
      key={task.id}
      draggable
      onDragStart={() => handleDragStart('task', task.id)}
      onDragOver={(e) => handleDragOver(e, task.id)}
      onDrop={() => handleDrop('task', task.id)}
      onDragEnd={handleDragEnd}
      className={`
        flex items-center gap-3 px-3 py-2 rounded-lg
        hover:bg-gray-100 dark:hover:bg-slate-800/80 transition-all
        ${draggedItem?.id === task.id ? 'opacity-50' : ''}
        ${dragOverId === task.id && draggedItem?.type === 'task' ? 'ring-2 ring-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : ''}
        ${task.isCompleted ? 'opacity-60' : ''}
      `}
    >
      {/* Drag handle */}
      <div className="cursor-grab active:cursor-grabbing text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
        </svg>
      </div>

      {/* Checkbox */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleTask(task.id);
        }}
        className={`
          w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
          transition-all duration-200
          ${task.isCompleted 
            ? 'bg-green-500 border-green-500 text-white' 
            : darkMode 
              ? 'border-gray-500 hover:border-indigo-400' 
              : 'border-gray-300 hover:border-indigo-500'
          }
        `}
      >
        {task.isCompleted && (
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
      
      {/* Workspace badge */}
      <div className={`w-1.5 h-4 rounded-full ${workspaceColors[task.workspaceCategory]} flex-shrink-0`} />
      
      {/* Priority indicator */}
      <div className={`
        w-2 h-2 rounded-full flex-shrink-0
        ${task.priority === 'urgent' ? 'bg-red-500 animate-pulse' : ''}
        ${task.priority === 'high' ? 'bg-orange-500' : ''}
        ${task.priority === 'medium' ? 'bg-yellow-500' : ''}
        ${task.priority === 'low' ? 'bg-green-500' : ''}
      `} />
      
      {/* Content */}
      <div 
        className="flex-1 min-w-0 cursor-pointer"
        onClick={() => onEditTask(task)}
      >
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium truncate ${
            task.isCompleted 
              ? darkMode ? 'text-gray-500 line-through' : 'text-gray-400 line-through'
              : darkMode ? 'text-gray-100' : 'text-gray-900'
          }`}>
            {task.title || 'Untitled task'}
          </span>
          {task.isFavorite && (
            <span className="text-red-500 text-xs">❤️</span>
          )}
          {task.subtasks.length > 0 && (
            <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              ({task.subtasks.filter(s => s.isCompleted).length}/{task.subtasks.length})
            </span>
          )}
          {task.linkedNoteIds.length > 0 && (
            <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>🔗{task.linkedNoteIds.length}</span>
          )}
        </div>
        {task.description && (
          <p className={`text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {task.description.slice(0, 50)}
          </p>
        )}
      </div>

      {/* Due date */}
      {task.dueDate && (
        <span className={`text-xs flex-shrink-0 ${getDueDateColor(task.dueDate, task.isCompleted)}`}>
          {formatDueDate(task.dueDate)}
        </span>
      )}

      {/* Timestamp */}
      <span className={`text-xs flex-shrink-0 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
        {formatTimestamp(task.updatedAt)}
      </span>
    </div>
  );

  const incompleteTasks = sortedTasks.filter(t => !t.isCompleted);
  const completedTasks = sortedTasks.filter(t => t.isCompleted);

  return (
    <div className="h-full flex flex-col">
      {/* Workspace tabs */}
      <div className={`flex items-center gap-2 px-4 py-3 border-b ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
        <span className={`text-sm mr-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Workspace:</span>
        <button
          onClick={() => setActiveWorkspace('all')}
          className={`px-3 py-1.5 text-sm rounded-lg transition-all ${
            activeWorkspace === 'all'
              ? darkMode ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'
              : darkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setActiveWorkspace('personal')}
          className={`px-3 py-1.5 text-sm rounded-lg transition-all flex items-center gap-2 ${
            activeWorkspace === 'personal'
              ? 'bg-purple-500 text-white'
              : darkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
          Personal
        </button>
        <button
          onClick={() => setActiveWorkspace('work')}
          className={`px-3 py-1.5 text-sm rounded-lg transition-all flex items-center gap-2 ${
            activeWorkspace === 'work'
              ? 'bg-blue-500 text-white'
              : darkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          Work
        </button>
        
        <div className="flex-1" />
        
        {/* Stats */}
        <div className={`flex items-center gap-4 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          <span>{filteredNotes.length} notes</span>
          <span>{incompleteTasks.length} tasks</span>
          <span className="text-green-500">{completedTasks.length} done</span>
        </div>
      </div>

      {/* Content tabs */}
      <div className={`flex border-b ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'all'
              ? 'border-indigo-500 text-indigo-500'
              : darkMode ? 'border-transparent text-gray-400 hover:text-gray-200' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          All Items
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'notes'
              ? 'border-indigo-500 text-indigo-500'
              : darkMode ? 'border-transparent text-gray-400 hover:text-gray-200' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Notes ({filteredNotes.length})
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'tasks'
              ? 'border-indigo-500 text-indigo-500'
              : darkMode ? 'border-transparent text-gray-400 hover:text-gray-200' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Tasks ({filteredTasks.length})
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {(activeTab === 'all' || activeTab === 'tasks') && incompleteTasks.length > 0 && (
          <div className="p-2">
            {activeTab === 'all' && (
              <div className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Tasks
              </div>
            )}
            <div className="space-y-0.5">
              {incompleteTasks.map(renderTaskItem)}
            </div>
          </div>
        )}

        {(activeTab === 'all' || activeTab === 'notes') && sortedNotes.length > 0 && (
          <div className="p-2">
            {activeTab === 'all' && (
              <div className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Notes
              </div>
            )}
            <div className="space-y-0.5">
              {sortedNotes.map(renderNoteItem)}
            </div>
          </div>
        )}

        {(activeTab === 'all' || activeTab === 'tasks') && completedTasks.length > 0 && (
          <div className="p-2">
            <div className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Completed
              <span className="text-green-500">✓</span>
            </div>
            <div className="space-y-0.5">
              {completedTasks.map(renderTaskItem)}
            </div>
          </div>
        )}

        {filteredNotes.length === 0 && filteredTasks.length === 0 && (
          <div className={`flex items-center justify-center h-full ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <div className="text-center">
              <p className={`text-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>No items yet</p>
              <p className="text-sm mt-1">Create a note or task to get started</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
