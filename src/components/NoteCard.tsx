import { useState, useRef, useEffect } from 'react';
import {
  Pin,
  Trash2,
  Link,
  MoreHorizontal,
  Palette,
  FileText,
  CheckSquare,
  Unlink,
  Star,
  Archive,
  Copy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import { NOTE_COLORS } from '../types';
import type { Note } from '../types';
import { format } from 'date-fns';

interface NoteCardProps {
  note: Note;
  onEdit: () => void;
}

export function NoteCard({ note, onEdit }: NoteCardProps) {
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
    copyToClipboard,
    moveToTrash,
  } = useApp();

  const [showMenu, setShowMenu] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLinkMenu, setShowLinkMenu] = useState(false);
  const [linkSearch, setLinkSearch] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
        setShowColorPicker(false);
        setShowLinkMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const linkedNotes = note.linkedNoteIds.map(id => getNoteById(id)).filter(Boolean);
  const linkedTasks = note.linkedTaskIds.map(id => getTaskById(id)).filter(Boolean);
  const totalLinks = linkedNotes.length + linkedTasks.length;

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
  const textColor = darkMode
    ? (isLightColor ? 'text-gray-800' : 'text-white')
    : (isLightColor ? 'text-gray-800' : 'text-gray-800');

  return (
    <div
      className={cn(
        'group relative rounded-2xl p-4 transition-all duration-300 cursor-pointer',
        'hover:shadow-xl hover:-translate-y-1',
        note.isPinned && 'ring-2 ring-amber-400/50'
      )}
      style={{
        backgroundColor: darkMode && note.color === '#ffffff' ? '#1e293b' : note.color,
      }}
      onClick={onEdit}
    >
      {/* Pin indicator */}
      {note.isPinned && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center shadow-lg">
          <Pin size={12} className="text-white" />
        </div>
      )}

      {/* Menu button */}
      <div
        ref={menuRef}
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setShowMenu(!showMenu)}
          className={cn(
            'p-2 rounded-lg transition-colors',
            darkMode && note.color === '#ffffff'
              ? 'hover:bg-slate-700 text-gray-400'
              : 'hover:bg-black/10 text-gray-600'
          )}
        >
          <MoreHorizontal size={16} />
        </button>

        {/* Dropdown menu */}
        {showMenu && (
          <div className={cn(
            'absolute right-0 top-full mt-1 w-48 rounded-xl shadow-xl z-20 py-1 overflow-hidden',
            darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
          )}>
            <button
              onClick={() => {
                updateNote(note.id, { isPinned: !note.isPinned });
                setShowMenu(false);
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Pin size={16} />
              {note.isPinned ? 'Unpin' : 'Pin'}
            </button>

            <button
              onClick={() => {
                setShowColorPicker(!showColorPicker);
                setShowLinkMenu(false);
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Palette size={16} />
              Change color
            </button>

            <button
              onClick={() => {
                setShowLinkMenu(!showLinkMenu);
                setShowColorPicker(false);
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Link size={16} />
              Link to...
            </button>

            <div className={cn(
              'my-1 border-t',
              darkMode ? 'border-slate-700' : 'border-gray-200'
            )} />

            <button
              onClick={() => {
                updateNote(note.id, { isFavorite: !note.isFavorite });
                setShowMenu(false);
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Star size={16} className={note.isFavorite ? 'text-amber-400 fill-amber-400' : ''} />
              {note.isFavorite ? 'Unfavorite' : 'Favorite'}
            </button>

            <button
              onClick={() => {
                copyToClipboard('note', note.id);
                setShowMenu(false);
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Copy size={16} />
              Copy
            </button>

            <button
              onClick={() => {
                updateNote(note.id, { isArchived: !note.isArchived });
                setShowMenu(false);
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                darkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Archive size={16} />
              {note.isArchived ? 'Unarchive' : 'Archive'}
            </button>

            <div className={cn(
              'my-1 border-t',
              darkMode ? 'border-slate-700' : 'border-gray-200'
            )} />

            <button
              onClick={() => {
                moveToTrash('note', note.id);
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 size={16} />
              Move to Trash
            </button>
          </div>
        )}

        {/* Color picker */}
        {showColorPicker && (
          <div className={cn(
            'absolute right-0 top-full mt-1 p-3 rounded-xl shadow-xl z-20',
            darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
          )}>
            <div className="grid grid-cols-5 gap-2">
              {NOTE_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => {
                    updateNote(note.id, { color });
                    setShowColorPicker(false);
                    setShowMenu(false);
                  }}
                  className={cn(
                    'w-7 h-7 rounded-full transition-transform hover:scale-110',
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

        {/* Link menu */}
        {showLinkMenu && (
          <div className={cn(
            'absolute right-0 top-full mt-1 w-72 rounded-xl shadow-xl z-20 overflow-hidden',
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
                  Linked items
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

              {availableNotes.length === 0 && availableTasks.length === 0 && linkSearch && (
                <div className={cn(
                  'p-4 text-center text-sm',
                  darkMode ? 'text-gray-500' : 'text-gray-400'
                )}>
                  No items found
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-2">
        {note.title && (
          <h3 className={cn(
            'font-semibold text-base line-clamp-2',
            darkMode && note.color === '#ffffff' ? 'text-white' : textColor
          )}>
            {note.title}
          </h3>
        )}
        {note.content && (
          <p className={cn(
            'text-sm line-clamp-4 whitespace-pre-wrap',
            darkMode && note.color === '#ffffff' ? 'text-gray-300' : 'text-gray-600',
            !isLightColor && 'opacity-90'
          )}>
            {note.content}
          </p>
        )}
        {!note.title && !note.content && (
          <p className={cn(
            'text-sm italic',
            darkMode ? 'text-gray-500' : 'text-gray-400'
          )}>
            Empty note
          </p>
        )}
      </div>

      {/* Footer */}
      <div className={cn(
        'flex items-center justify-between mt-3 pt-3 border-t',
        darkMode && note.color === '#ffffff' ? 'border-slate-600' : 'border-black/10'
      )}>
        <span className={cn(
          'text-xs',
          darkMode && note.color === '#ffffff' ? 'text-gray-500' : 'text-gray-500'
        )}>
          {format(note.updatedAt, 'MMM d, yyyy')}
        </span>

        {totalLinks > 0 && (
          <div className={cn(
            'flex items-center gap-1 text-xs px-2 py-1 rounded-full',
            darkMode && note.color === '#ffffff' ? 'bg-slate-700 text-gray-400' : 'bg-black/10 text-gray-600'
          )}>
            <Link size={10} />
            {totalLinks}
          </div>
        )}
      </div>
    </div>
  );
}
