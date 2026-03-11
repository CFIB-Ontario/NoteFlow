import React, { useState } from 'react';
import { Task, KanbanColumn } from '../types';
import { useApp } from '../context/AppContext';
import { TaskEditor } from './TaskEditor';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { Briefcase, User } from 'lucide-react';

export function KanbanBoard() {
  const { tasks: allTasks } = useApp();
  const tasks = allTasks.filter(t => !t.isArchived);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const onEditTask = (task: Task) => setEditingTask(task);
  const { 
    kanbanColumns, 
    setKanbanColumns, 
    updateTask, 
    toggleTask,
    addTaskWithData,
    activeWorkspace,
    setActiveWorkspace
  } = useApp();
  
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);
  const [editingColumn, setEditingColumn] = useState<string | null>(null);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [addingTaskToColumn, setAddingTaskToColumn] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Filter tasks by workspace
  const filteredTasks = activeWorkspace === 'all' 
    ? tasks 
    : tasks.filter(t => t.workspaceCategory === activeWorkspace);

  const getTasksForColumn = (columnId: string) => {
    return filteredTasks
      .filter(t => (t.kanbanColumnId || 'backlog') === columnId)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  };

  const formatDueDate = (timestamp: number | null) => {
    if (!timestamp) return null;
    const date = new Date(timestamp);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM d');
  };

  const getDueDateColor = (timestamp: number | null, isCompleted: boolean) => {
    if (!timestamp || isCompleted) return 'text-gray-400';
    const date = new Date(timestamp);
    if (isPast(date) && !isToday(date)) return 'text-red-500';
    if (isToday(date)) return 'text-orange-500';
    return 'text-gray-500';
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, columnId: string, taskId?: string) => {
    e.preventDefault();
    setDragOverColumn(columnId);
    if (taskId) setDragOverTaskId(taskId);
  };

  const handleDragLeave = () => {
    setDragOverTaskId(null);
  };

  const handleDrop = (e: React.DragEvent, columnId: string, targetTaskId?: string) => {
    e.preventDefault();
    
    if (draggedTask) {
      const columnTasks = getTasksForColumn(columnId);
      let newOrder = 0;
      
      if (targetTaskId) {
        const targetIndex = columnTasks.findIndex(t => t.id === targetTaskId);
        if (targetIndex !== -1) {
          const targetTask = columnTasks[targetIndex];
          newOrder = (targetTask.order || 0) - 0.5;
        }
      } else {
        newOrder = columnTasks.length > 0 
          ? Math.max(...columnTasks.map(t => t.order || 0)) + 1 
          : 0;
      }

      updateTask(draggedTask.id, { 
        kanbanColumnId: columnId,
        order: newOrder
      });
    }
    
    setDraggedTask(null);
    setDragOverColumn(null);
    setDragOverTaskId(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverColumn(null);
    setDragOverTaskId(null);
  };

  // Column management
  const addColumn = () => {
    if (!newColumnTitle.trim()) return;
    
    const newColumn: KanbanColumn = {
      id: `col-${Date.now()}`,
      title: newColumnTitle.trim(),
      color: ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#22c55e', '#06b6d4'][Math.floor(Math.random() * 6)],
      order: kanbanColumns.length
    };
    
    setKanbanColumns([...kanbanColumns, newColumn]);
    setNewColumnTitle('');
    setShowAddColumn(false);
  };

  const updateColumn = (columnId: string, title: string) => {
    setKanbanColumns(kanbanColumns.map(col => 
      col.id === columnId ? { ...col, title } : col
    ));
    setEditingColumn(null);
  };

  const deleteColumn = (columnId: string) => {
    // Move all tasks in this column to backlog
    filteredTasks
      .filter(t => t.kanbanColumnId === columnId)
      .forEach(t => updateTask(t.id, { kanbanColumnId: 'backlog' }));
    
    setKanbanColumns(kanbanColumns.filter(col => col.id !== columnId));
  };

  const addQuickTask = (columnId: string) => {
    if (!newTaskTitle.trim()) return;
    
    addTaskWithData({
      title: newTaskTitle.trim(),
      kanbanColumnId: columnId,
      workspaceCategory: activeWorkspace === 'all' ? 'personal' : activeWorkspace,
    });
    
    setNewTaskTitle('');
    setAddingTaskToColumn(null);
  };



  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500';
      case 'high': return 'border-l-orange-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Workspace tabs */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
        <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">Workspace:</span>
        <button
          onClick={() => setActiveWorkspace('all')}
          className={`px-3 py-1.5 text-sm rounded-lg transition-all ${
            activeWorkspace === 'all'
              ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setActiveWorkspace('personal')}
          className={`px-3 py-1.5 text-sm rounded-lg transition-all flex items-center gap-2 ${
            activeWorkspace === 'personal'
              ? 'bg-purple-500 text-white'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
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
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          Work
        </button>
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-4">
        <div className="flex gap-4 h-full min-w-max">
          {kanbanColumns.map(column => {
            const columnTasks = getTasksForColumn(column.id);
            const isOver = dragOverColumn === column.id;
            
            return (
              <div
                key={column.id}
                className={`
                  w-72 flex-shrink-0 flex flex-col rounded-xl
                  bg-gray-100 dark:bg-gray-800/50 transition-all
                  ${isOver ? 'ring-2 ring-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : ''}
                `}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDrop={(e) => handleDrop(e, column.id)}
              >
                {/* Column header */}
                <div className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: column.color }}
                    />
                    {editingColumn === column.id ? (
                      <input
                        type="text"
                        defaultValue={column.title}
                        className="bg-transparent border-b border-gray-400 outline-none text-sm font-semibold"
                        autoFocus
                        onBlur={(e) => updateColumn(column.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') updateColumn(column.id, e.currentTarget.value);
                          if (e.key === 'Escape') setEditingColumn(null);
                        }}
                      />
                    ) : (
                      <span 
                        className="text-sm font-semibold text-gray-700 dark:text-gray-200 cursor-pointer"
                        onClick={() => setEditingColumn(column.id)}
                      >
                        {column.title}
                      </span>
                    )}
                    <span className="text-xs text-gray-400 bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                      {columnTasks.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setAddingTaskToColumn(column.id)}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                    {!['backlog', 'todo', 'in-progress', 'review', 'done'].includes(column.id) && (
                      <button
                        onClick={() => deleteColumn(column.id)}
                        className="p-1 text-gray-400 hover:text-red-500 rounded"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {/* Add task input */}
                {addingTaskToColumn === column.id && (
                  <div className="px-3 pb-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Task title..."
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addQuickTask(column.id);
                        if (e.key === 'Escape') {
                          setAddingTaskToColumn(null);
                          setNewTaskTitle('');
                        }
                      }}
                      onBlur={() => {
                        if (newTaskTitle.trim()) addQuickTask(column.id);
                        else {
                          setAddingTaskToColumn(null);
                          setNewTaskTitle('');
                        }
                      }}
                    />
                  </div>
                )}

                {/* Tasks */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {columnTasks.map(task => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                      onDragOver={(e) => handleDragOver(e, column.id, task.id)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, column.id, task.id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => onEditTask(task)}
                      className={`
                        p-3 rounded-lg bg-white dark:bg-gray-900 shadow-sm 
                        cursor-pointer hover:shadow-md transition-all
                        border-l-4 ${getPriorityColor(task.priority)}
                        ${draggedTask?.id === task.id ? 'opacity-50 scale-95' : ''}
                        ${dragOverTaskId === task.id ? 'ring-2 ring-indigo-500' : ''}
                      `}
                    >
                      <div className="flex items-start gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTask(task.id);
                          }}
                          className={`
                            mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center
                            ${task.isCompleted 
                              ? 'bg-green-500 border-green-500 text-white' 
                              : 'border-gray-300 dark:border-gray-600'
                            }
                          `}
                        >
                          {task.isCompleted && (
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            {/* Workspace toggle button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const newCategory = task.workspaceCategory === 'personal' ? 'work' : 'personal';
                                updateTask(task.id, { workspaceCategory: newCategory });
                              }}
                              className={`
                                w-5 h-5 rounded flex-shrink-0 flex items-center justify-center transition-all
                                ${task.workspaceCategory === 'work' 
                                  ? 'bg-blue-500 text-white hover:bg-blue-600' 
                                  : 'bg-purple-500 text-white hover:bg-purple-600'
                                }
                              `}
                              title={`Switch to ${task.workspaceCategory === 'personal' ? 'Work' : 'Personal'}`}
                            >
                              {task.workspaceCategory === 'work' ? (
                                <Briefcase size={10} />
                              ) : (
                                <User size={10} />
                              )}
                            </button>
                            <span className={`text-sm font-medium truncate ${
                              task.isCompleted ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'
                            }`}>
                              {task.title || 'Untitled'}
                            </span>
                          </div>
                          
                          {task.description && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {task.dueDate && (
                              <span className={`text-xs ${getDueDateColor(task.dueDate, task.isCompleted)}`}>
                                📅 {formatDueDate(task.dueDate)}
                              </span>
                            )}
                            {task.subtasks.length > 0 && (
                              <span className="text-xs text-gray-400">
                                ✓ {task.subtasks.filter(s => s.isCompleted).length}/{task.subtasks.length}
                              </span>
                            )}
                            {task.linkedNoteIds.length > 0 && (
                              <span className="text-xs text-gray-400">
                                🔗 {task.linkedNoteIds.length}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {columnTasks.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-sm">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Add column button */}
          {showAddColumn ? (
            <div className="w-72 flex-shrink-0 p-3 rounded-xl bg-gray-100 dark:bg-gray-800/50">
              <input
                type="text"
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                placeholder="Column name..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addColumn();
                  if (e.key === 'Escape') {
                    setShowAddColumn(false);
                    setNewColumnTitle('');
                  }
                }}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={addColumn}
                  className="flex-1 px-3 py-1.5 text-sm bg-indigo-500 text-white rounded-lg hover:bg-indigo-600"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddColumn(false);
                    setNewColumnTitle('');
                  }}
                  className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddColumn(true)}
              className="w-72 flex-shrink-0 p-4 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 text-gray-400 hover:text-gray-600 hover:border-gray-400 dark:hover:border-gray-600 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Column
            </button>
          )}
        </div>
      </div>
      
      {/* Task Editor Modal */}
      {editingTask && (
        <TaskEditor task={editingTask} onClose={() => setEditingTask(null)} />
      )}
    </div>
  );
}
