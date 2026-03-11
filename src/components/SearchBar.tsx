import { useState, useRef, useEffect } from 'react';
import { Search, X, FileText, CheckSquare, Folder, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSearch } from '../hooks/useSearch';
import { cn } from '../utils/cn';
import type { Note, Task, Page } from '../types';
import { format } from 'date-fns';

export function SearchBar() {
  const {
    pages,
    notes,
    tasks,
    searchQuery,
    darkMode,
    setSearchQuery,
    setCurrentView,
    setCurrentPageId,
  } = useApp();

  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const results = useSearch({ notes, tasks, pages, query: searchQuery });

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelectResult(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      setSearchQuery('');
      inputRef.current?.blur();
    }
  };

  const handleSelectResult = (result: typeof results[0]) => {
    if (result.type === 'page') {
      setCurrentPageId((result.item as Page).id);
      setCurrentView('page');
    } else if (result.type === 'note') {
      const note = result.item as Note;
      if (note.pageId) {
        setCurrentPageId(note.pageId);
        setCurrentView('page');
      } else {
        setCurrentView('notes');
      }
    } else {
      const task = result.item as Task;
      if (task.pageId) {
        setCurrentPageId(task.pageId);
        setCurrentView('page');
      } else {
        setCurrentView('tasks');
      }
    }
    setSearchQuery('');
    inputRef.current?.blur();
  };

  const getResultIcon = (type: 'note' | 'task' | 'page') => {
    switch (type) {
      case 'note':
        return <FileText size={16} className="text-amber-400" />;
      case 'task':
        return <CheckSquare size={16} className="text-emerald-400" />;
      case 'page':
        return <Folder size={16} className="text-indigo-400" />;
    }
  };

  const getResultTitle = (result: typeof results[0]) => {
    if (result.type === 'page') {
      return (result.item as Page).title;
    } else if (result.type === 'note') {
      const note = result.item as Note;
      return note.title || 'Untitled note';
    } else {
      const task = result.item as Task;
      return task.title || 'Untitled task';
    }
  };

  const getResultPreview = (result: typeof results[0]) => {
    if (result.type === 'note') {
      const note = result.item as Note;
      return note.content?.slice(0, 80) || '';
    } else if (result.type === 'task') {
      const task = result.item as Task;
      return task.description?.slice(0, 80) || '';
    }
    return '';
  };

  const showResults = isFocused && searchQuery.trim().length > 0;

  return (
    <div className="relative w-full max-w-2xl">
      <div
        className={cn(
          'relative flex items-center rounded-2xl transition-all duration-300',
          darkMode
            ? 'bg-slate-800/80 border border-slate-700'
            : 'bg-white/80 border border-gray-200',
          isFocused && (darkMode ? 'ring-2 ring-indigo-500/50 border-indigo-500' : 'ring-2 ring-indigo-500/30 border-indigo-500'),
          'backdrop-blur-xl shadow-lg'
        )}
      >
        <Search
          size={18}
          className={cn(
            'absolute left-4 transition-colors',
            isFocused
              ? 'text-indigo-400'
              : darkMode
                ? 'text-gray-500'
                : 'text-gray-400'
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder="Search notes, tasks, pages... (⌘K)"
          className={cn(
            'w-full py-3.5 pl-11 pr-20 rounded-2xl bg-transparent focus:outline-none text-sm',
            darkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
          )}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className={cn(
              'absolute right-4 p-1.5 rounded-lg transition-colors',
              darkMode
                ? 'text-gray-500 hover:text-gray-300 hover:bg-slate-700'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            )}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {showResults && (
        <div
          ref={resultsRef}
          className={cn(
            'absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden shadow-2xl z-50 max-h-[60vh] overflow-y-auto',
            darkMode
              ? 'bg-slate-800 border border-slate-700'
              : 'bg-white border border-gray-200'
          )}
        >
          {results.length === 0 ? (
            <div className={cn(
              'p-8 text-center',
              darkMode ? 'text-gray-400' : 'text-gray-500'
            )}>
              <Search size={40} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">No results found</p>
              <p className="text-sm mt-1 opacity-70">Try a different search term</p>
            </div>
          ) : (
            <div className="py-2">
              <div className={cn(
                'px-4 py-2 text-xs font-semibold uppercase tracking-wider',
                darkMode ? 'text-gray-500' : 'text-gray-400'
              )}>
                {results.length} result{results.length !== 1 ? 's' : ''}
              </div>
              {results.map((result, index) => (
                <button
                  key={`${result.type}-${result.item.id}`}
                  onClick={() => handleSelectResult(result)}
                  className={cn(
                    'w-full flex items-start gap-3 px-4 py-3 transition-colors text-left',
                    index === selectedIndex
                      ? darkMode
                        ? 'bg-slate-700/50'
                        : 'bg-indigo-50'
                      : darkMode
                        ? 'hover:bg-slate-700/30'
                        : 'hover:bg-gray-50'
                  )}
                >
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                    darkMode ? 'bg-slate-700' : 'bg-gray-100'
                  )}>
                    {getResultIcon(result.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={cn(
                      'font-medium truncate',
                      darkMode ? 'text-white' : 'text-gray-900'
                    )}>
                      {getResultTitle(result)}
                    </div>
                    {getResultPreview(result) && (
                      <div className={cn(
                        'text-sm truncate mt-0.5',
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      )}>
                        {getResultPreview(result)}
                      </div>
                    )}
                    <div className={cn(
                      'flex items-center gap-2 mt-1 text-xs',
                      darkMode ? 'text-gray-500' : 'text-gray-400'
                    )}>
                      <span className="capitalize">{result.type}</span>
                      <span>•</span>
                      <span>{format(result.item.updatedAt, 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                  <ArrowRight size={16} className={cn(
                    'flex-shrink-0 mt-2',
                    darkMode ? 'text-gray-600' : 'text-gray-300'
                  )} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
