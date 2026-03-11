import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Task, Note } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Circle,
  StickyNote,
  Briefcase,
  User,
  Calendar
} from 'lucide-react';

interface MonthlyCalendarProps {
  onEditTask: (task: Task) => void;
  onEditNote: (note: Note) => void;
}

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({ onEditTask, onEditNote }) => {
  const { tasks, notes, toggleTask, addTaskWithData, darkMode } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Get first day of month and total days
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  // Get previous month days to fill the grid
  const prevMonthLastDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];

  const goToPrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  // Get tasks for a specific date
  const getTasksForDate = (date: Date): Task[] => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return tasks.filter(task => {
      if (!task.dueDate || task.isArchived) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate >= startOfDay && taskDate <= endOfDay;
    });
  };

  // Get notes for a specific date (created or updated)
  const getNotesForDate = (date: Date): Note[] => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return notes.filter(note => {
      if (note.isArchived) return false;
      const noteDate = new Date(note.createdAt);
      return noteDate >= startOfDay && noteDate <= endOfDay;
    });
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date): boolean => {
    if (!selectedDate) return false;
    return date.getDate() === selectedDate.getDate() &&
           date.getMonth() === selectedDate.getMonth() &&
           date.getFullYear() === selectedDate.getFullYear();
  };

  const handleAddTask = (date: Date) => {
    const task = addTaskWithData({
      title: '',
      dueDate: date.getTime(),
      kanbanColumnId: 'backlog'
    });
    onEditTask(task);
  };

  // Generate calendar days
  const calendarDays = [];
  
  // Previous month days
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    calendarDays.push({
      day: prevMonthLastDay - i,
      isCurrentMonth: false,
      date: new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, prevMonthLastDay - i)
    });
  }
  
  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: true,
      date: new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    });
  }
  
  // Next month days to complete the grid
  const remainingDays = 42 - calendarDays.length; // 6 rows * 7 days
  for (let day = 1; day <= remainingDays; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: false,
      date: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, day)
    });
  }

  // Text colors
  const textPrimary = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-300' : 'text-gray-600';
  const textMuted = darkMode ? 'text-gray-500' : 'text-gray-400';

  // Selected date tasks and notes
  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];
  const selectedDateNotes = selectedDate ? getNotesForDate(selectedDate) : [];

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
      {/* Calendar Grid */}
      <div className={`flex-1 rounded-xl border shadow-sm overflow-hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        {/* Header */}
        <div className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className={`text-xl font-bold ${textPrimary}`}>
                {months[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <button
                onClick={goToToday}
                className={`px-3 py-1 text-sm rounded-lg border transition-colors ${
                  darkMode 
                    ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                    : 'border-gray-300 hover:bg-gray-100 text-gray-600'
                }`}
              >
                Today
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={goToPrevMonth}
                className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              >
                <ChevronLeft className={`w-5 h-5 ${textSecondary}`} />
              </button>
              <button
                onClick={goToNextMonth}
                className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              >
                <ChevronRight className={`w-5 h-5 ${textSecondary}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Week Days Header */}
        <div className={`grid grid-cols-7 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          {weekDays.map(day => (
            <div key={day} className={`p-2 text-center text-sm font-medium ${textMuted}`}>
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 flex-1">
          {calendarDays.map((calDay, index) => {
            const dayTasks = getTasksForDate(calDay.date);
            const dayNotes = getNotesForDate(calDay.date);
            const hasItems = dayTasks.length > 0 || dayNotes.length > 0;
            const completedTasks = dayTasks.filter(t => t.isCompleted).length;
            const incompleteTasks = dayTasks.filter(t => !t.isCompleted).length;
            
            return (
              <div
                key={index}
                onClick={() => setSelectedDate(calDay.date)}
                className={`
                  min-h-[80px] lg:min-h-[100px] p-1 border-b border-r cursor-pointer transition-colors
                  ${darkMode ? 'border-gray-700' : 'border-gray-100'}
                  ${!calDay.isCurrentMonth ? (darkMode ? 'bg-gray-900/50' : 'bg-gray-50') : ''}
                  ${isSelected(calDay.date) ? (darkMode ? 'bg-blue-900/30' : 'bg-blue-50') : ''}
                  ${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}
                `}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`
                    text-sm w-7 h-7 flex items-center justify-center rounded-full
                    ${!calDay.isCurrentMonth ? textMuted : textPrimary}
                    ${isToday(calDay.date) ? 'bg-blue-500 text-white font-bold' : ''}
                  `}>
                    {calDay.day}
                  </span>
                  {hasItems && (
                    <div className="flex gap-0.5">
                      {incompleteTasks > 0 && (
                        <span className="w-2 h-2 rounded-full bg-orange-500" />
                      )}
                      {completedTasks > 0 && (
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                      )}
                      {dayNotes.length > 0 && (
                        <span className="w-2 h-2 rounded-full bg-purple-500" />
                      )}
                    </div>
                  )}
                </div>
                
                {/* Task/Note preview */}
                <div className="space-y-0.5 overflow-hidden">
                  {dayTasks.slice(0, 2).map(task => (
                    <div
                      key={task.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTask(task);
                      }}
                      className={`
                        text-xs px-1 py-0.5 rounded truncate flex items-center gap-1
                        ${task.isCompleted 
                          ? (darkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700')
                          : task.workspaceCategory === 'work'
                            ? (darkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700')
                            : (darkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-700')
                        }
                      `}
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                      ) : (
                        <Circle className="w-3 h-3 flex-shrink-0" />
                      )}
                      <span className="truncate">{task.title || 'Untitled'}</span>
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <span className={`text-xs ${textMuted} px-1`}>+{dayTasks.length - 2} more</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Date Panel */}
      <div className={`w-full lg:w-80 rounded-xl border shadow-sm overflow-hidden flex flex-col ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        {selectedDate ? (
          <>
            <div className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className={`font-semibold ${textPrimary}`}>
                    {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
                  </h3>
                  <p className={`text-sm ${textSecondary}`}>
                    {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <button
                  onClick={() => handleAddTask(selectedDate)}
                  className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  title="Add task"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Tasks */}
              {selectedDateTasks.length > 0 && (
                <div>
                  <h4 className={`text-sm font-medium ${textSecondary} mb-2 flex items-center gap-2`}>
                    <Calendar className="w-4 h-4" />
                    Tasks ({selectedDateTasks.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedDateTasks.map(task => (
                      <div
                        key={task.id}
                        onClick={() => onEditTask(task)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          darkMode ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTask(task.id);
                            }}
                            className="mt-0.5 flex-shrink-0"
                          >
                            {task.isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            ) : (
                              <Circle className={`w-4 h-4 ${textMuted}`} />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${task.isCompleted ? 'line-through text-gray-500' : textPrimary}`}>
                              {task.title || 'Untitled task'}
                            </p>
                            {task.description && (
                              <p className={`text-xs ${textMuted} mt-1 line-clamp-2`}>{task.description}</p>
                            )}
                            <div className="flex items-center gap-2 mt-1">
                              {task.workspaceCategory === 'work' ? (
                                <span className="flex items-center gap-1 text-xs text-blue-500">
                                  <Briefcase className="w-3 h-3" /> Work
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-xs text-purple-500">
                                  <User className="w-3 h-3" /> Personal
                                </span>
                              )}
                              {task.subtasks.length > 0 && (
                                <span className={`text-xs ${textMuted}`}>
                                  {task.subtasks.filter(s => s.isCompleted).length}/{task.subtasks.length} subtasks
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedDateNotes.length > 0 && (
                <div>
                  <h4 className={`text-sm font-medium ${textSecondary} mb-2 flex items-center gap-2`}>
                    <StickyNote className="w-4 h-4" />
                    Notes Created ({selectedDateNotes.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedDateNotes.map(note => (
                      <div
                        key={note.id}
                        onClick={() => onEditNote(note)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          darkMode ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                        style={{ borderLeft: `3px solid ${note.color}` }}
                      >
                        <p className={`text-sm ${textPrimary}`}>{note.title || 'Untitled note'}</p>
                        {note.content && (
                          <p className={`text-xs ${textMuted} mt-1 line-clamp-2`}>{note.content}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          {note.category === 'work' ? (
                            <span className="flex items-center gap-1 text-xs text-blue-500">
                              <Briefcase className="w-3 h-3" /> Work
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-purple-500">
                              <User className="w-3 h-3" /> Personal
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedDateTasks.length === 0 && selectedDateNotes.length === 0 && (
                <div className={`text-center py-8 ${textMuted}`}>
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No items for this date</p>
                  <button
                    onClick={() => handleAddTask(selectedDate)}
                    className="mt-3 text-sm text-blue-500 hover:text-blue-600"
                  >
                    + Add a task
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className={`flex-1 flex items-center justify-center ${textMuted}`}>
            <div className="text-center">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Select a date to view details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
