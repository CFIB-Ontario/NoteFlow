import { useState, useEffect, useRef } from 'react';
import { X, Pin, Link, Palette, FileText, CheckSquare, Unlink, Briefcase, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import { NOTE_COLORS } from '../types';
import type { Note, WorkspaceCategory } from '../types';

interface NoteEditorProps {
  note: Note;
  onClose: () => void;
}

export function NoteEditor({ note, onClose }: NoteEditorProps) {
  const {
    notes,
    tasks,
    darkMode,
    updateNote,
    linkNoteToNote,
    linkNoteToTask,
    unlinkNoteFromNote,
    unlinkNoteFromTask,
    getNoteById,
    getTaskById,
    getPageById,
  } = useApp();

  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLinkMenu, setShowLinkMenu] = useState(false);
  const [linkSearch, setLinkSearch] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (title !== note.title || content !== note.content) {
        updateNote(note.id, { title, content });
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [title, content, note.id, note.title, note.content, updateNote]);

  const linkedNotes = note.linkedNoteIds.map(id => getNoteById(id)).filter(Boolean);
  const linkedTasks = note.linkedTaskIds.map(id => getTaskById(id)).filter(Boolean);
  const totalLinks = linkedNotes.length + linkedTasks.length;
  const page = getPageById(note.pageId);

  const availableNotes = notes.filter(n =>
    n.id !== note.id &&
    !note.linkedNoteIds.includes(n.id) &&
    (n.title.toLowerCase().includes(linkSearch.toLowerCase()) ||
     n.content.toLowerCase().includes(linkSearch.toLowerCase()))
  );

  const availableTasks = tasks.filter(t =>
    !note.linkedTaskIds.includes(t.id) &&
    (t.title.toLowerCase().includes(linkSearch.toLowerCase()) ||
     t.description.toLowerCase().includes(linkSearch.toLowerCase()))
  );

  const isLightColor = note.color === '#ffffff' || note.color === '#fef3c7';
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);

  const workspaceOptions: { value: WorkspaceCategory; label: string; color: string; icon: React.ReactNode }[] = [
    { value: 'personal', label: 'Personal', color: '#8b5cf6', icon: <User size={14} /> },
    { value: 'work', label: 'Work', color: '#3b82f6', icon: <Briefcase size={14} /> },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div
        className={cn(
          'w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden',
          darkMode && note.color === '#ffffff' ? 'bg-slate-800' : ''
        )}
        style={{
          backgroundColor: darkMode && note.color === '#ffffff' ? undefined : note.color,
        }}
      >
        {/* Header */}
        <div className={cn(
          'flex items-center justify-between p-4 border-b',
          darkMode && note.color === '#ffffff' ? 'border-slate-700' : 'border-black/10'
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
            
            {/* Workspace selector */}
            <div className="relative">
              <button
                onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full transition-colors',
                  note.category === 'work' 
                    ? 'bg-blue-500/20 text-blue-500' 
                    : 'bg-purple-500/20 text-purple-500'
                )}
              >
                {note.category === 'work' ? <Briefcase size={12} /> : <User size={12} />}
                {note.category === 'work' ? 'Work' : 'Personal'}
              </button>
              
              {showWorkspaceMenu && (
                <div className={cn(
                  'absolute left-0 top-full mt-1 w-36 rounded-lg shadow-xl z-30 overflow-hidden',
                  darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                )}>
                  {workspaceOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        updateNote(note.id, { category: opt.value });
                        setShowWorkspaceMenu(false);
                      }}
                      className={cn(
                        'w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors',
                        note.category === opt.value 
                          ? 'bg-gray-100 dark:bg-slate-700' 
                          : 'hover:bg-gray-50 dark:hover:bg-slate-700/50',
                        darkMode ? 'text-gray-200' : 'text-gray-700'
                      )}
                    >
                      <span style={{ color: opt.color }}>{opt.icon}</span>
                      {opt.label}
                      {note.category === opt.value && (
                        <span className="ml-auto text-green-500">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {note.isPinned && (
              <span className={cn(
                'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-amber-400/20 text-amber-500'
              )}>
                <Pin size={10} />
                Pinned
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => updateNote(note.id, { isPinned: !note.isPinned })}
              className={cn(
                'p-2 rounded-xl transition-colors',
                note.isPinned
                  ? 'bg-amber-400/20 text-amber-500'
                  : darkMode && note.color === '#ffffff'
                    ? 'hover:bg-slate-700 text-gray-400'
                    : 'hover:bg-black/10 text-gray-600'
              )}
            >
              <Pin size={18} />
            </button>

            <div className="relative">
              <button
                onClick={() => { setShowColorPicker(!showColorPicker); setShowLinkMenu(false); }}
                className={cn(
                  'p-2 rounded-xl transition-colors',
                  darkMode && note.color === '#ffffff'
                    ? 'hover:bg-slate-700 text-gray-400'
                    : 'hover:bg-black/10 text-gray-600'
                )}
              >
                <Palette size={18} />
              </button>

              {showColorPicker && (
                <div className={cn(
                  'absolute right-0 top-full mt-2 p-3 rounded-xl shadow-xl z-20',
                  darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                )}>
                  <div className="grid grid-cols-5 gap-2">
                    {NOTE_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => {
                          updateNote(note.id, { color });
                          setShowColorPicker(false);
                        }}
                        className={cn(
                          'w-8 h-8 rounded-full transition-transform hover:scale-110',
                          note.color === color && 'ring-2 ring-offset-2 ring-indigo-500'
                        )}
                        style={{
                          backgroundColor: color,
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => { setShowLinkMenu(!showLinkMenu); setShowColorPicker(false); }}
                className={cn(
                  'p-2 rounded-xl transition-colors relative',
                  darkMode && note.color === '#ffffff'
                    ? 'hover:bg-slate-700 text-gray-400'
                    : 'hover:bg-black/10 text-gray-600'
                )}
              >
                <Link size={18} />
                {totalLinks > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center">
                    {totalLinks}
                  </span>
                )}
              </button>

              {showLinkMenu && (
                <div className={cn(
                  'absolute right-0 top-full mt-2 w-80 rounded-xl shadow-xl z-20 overflow-hidden',
                  darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                )}>
                  <div className="p-3">
                    <input
                      type="text"
                      value={linkSearch}
                      onChange={(e) => setLinkSearch(e.target.value)}
                      placeholder="Search to link..."
                      className={cn(
                        'w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500',
                        darkMode
                          ? 'bg-slate-900 border-slate-600 text-white placeholder-gray-500'
                          : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                      )}
                    />
                  </div>

                  {/* Current links */}
                  {totalLinks > 0 && (
                    <div className={cn(
                      'px-3 pb-2 border-b',
                      darkMode ? 'border-slate-700' : 'border-gray-200'
                    )}>
                      <div className={cn(
                        'text-xs font-semibold uppercase tracking-wider mb-2',
                        darkMode ? 'text-gray-500' : 'text-gray-400'
                      )}>
                        Linked items ({totalLinks})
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
                              onClick={() => unlinkNoteFromNote(note.id, n.id)}
                              className="p-1 hover:bg-red-500/20 rounded text-red-400"
                            >
                              <Unlink size={12} />
                            </button>
                          </div>
                        ))}
                        {linkedTasks.map(t => t && (
                          <div
                            key={t.id}
                            className={cn(
                              'flex items-center justify-between px-2 py-1.5 rounded-lg',
                              darkMode ? 'bg-slate-900/50' : 'bg-gray-50'
                            )}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <CheckSquare size={14} className="text-emerald-400 flex-shrink-0" />
                              <span className={cn(
                                'text-sm truncate',
                                darkMode ? 'text-gray-300' : 'text-gray-700'
                              )}>
                                {t.title || 'Untitled'}
                              </span>
                            </div>
                            <button
                              onClick={() => unlinkNoteFromTask(note.id, t.id)}
                              className="p-1 hover:bg-red-500/20 rounded text-red-400"
                            >
                              <Unlink size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="max-h-48 overflow-y-auto">
                    {availableNotes.length > 0 && (
                      <div className="p-2">
                        <div className={cn(
                          'text-xs font-semibold uppercase tracking-wider px-2 py-1',
                          darkMode ? 'text-gray-500' : 'text-gray-400'
                        )}>
                          Notes
                        </div>
                        {availableNotes.slice(0, 5).map(n => (
                          <button
                            key={n.id}
                            onClick={() => {
                              linkNoteToNote(note.id, n.id);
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
                        ))}
                      </div>
                    )}

                    {availableTasks.length > 0 && (
                      <div className="p-2">
                        <div className={cn(
                          'text-xs font-semibold uppercase tracking-wider px-2 py-1',
                          darkMode ? 'text-gray-500' : 'text-gray-400'
                        )}>
                          Tasks
                        </div>
                        {availableTasks.slice(0, 5).map(t => (
                          <button
                            key={t.id}
                            onClick={() => {
                              linkNoteToTask(note.id, t.id);
                              setLinkSearch('');
                            }}
                            className={cn(
                              'w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left transition-colors',
                              darkMode ? 'hover:bg-slate-700' : 'hover:bg-gray-50'
                            )}
                          >
                            <CheckSquare size={14} className="text-emerald-400" />
                            <span className={cn(
                              'text-sm truncate',
                              darkMode ? 'text-gray-300' : 'text-gray-700'
                            )}>
                              {t.title || 'Untitled'}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className={cn(
                'p-2 rounded-xl transition-colors',
                darkMode && note.color === '#ffffff'
                  ? 'hover:bg-slate-700 text-gray-400'
                  : 'hover:bg-black/10 text-gray-600'
              )}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className={cn(
              'w-full text-2xl font-bold bg-transparent focus:outline-none',
              darkMode && note.color === '#ffffff'
                ? 'text-white placeholder-gray-500'
                : isLightColor
                  ? 'text-gray-800 placeholder-gray-400'
                  : 'text-gray-800 placeholder-gray-500'
            )}
          />

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note here..."
            className={cn(
              'w-full min-h-[300px] bg-transparent focus:outline-none resize-none text-base leading-relaxed',
              darkMode && note.color === '#ffffff'
                ? 'text-gray-200 placeholder-gray-500'
                : isLightColor
                  ? 'text-gray-700 placeholder-gray-400'
                  : 'text-gray-700 placeholder-gray-500'
            )}
          />
        </div>
      </div>
    </div>
  );
}
