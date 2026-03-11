import { useState } from 'react';
import {
  Home,
  FileText,
  CheckSquare,
  Plus,
  ChevronRight,
  ChevronDown,
  Moon,
  Sun,
  X,
  Trash2,
  MoreHorizontal,
  Star,
  Archive,
  Calendar,
  LayoutGrid,
  Sunrise,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PAGE_COLORS, PAGE_ICONS } from '../types';
import { cn } from '../utils/cn';

export function Sidebar() {
  const {
    pages,
    currentView,
    currentPageId,
    sidebarOpen,
    darkMode,
    setCurrentView,
    setCurrentPageId,
    createPage,
    deletePage,
    toggleSidebar,
    toggleDarkMode,
  } = useApp();

  const [pagesExpanded, setPagesExpanded] = useState(true);
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageIcon, setNewPageIcon] = useState('📄');
  const [newPageColor, setNewPageColor] = useState('#6366f1');
  const [contextMenuPage, setContextMenuPage] = useState<string | null>(null);

  const handleCreatePage = () => {
    if (newPageTitle.trim()) {
      const page = createPage(newPageTitle.trim(), newPageIcon, newPageColor);
      setCurrentPageId(page.id);
      setCurrentView('page');
      setNewPageTitle('');
      setNewPageIcon('📄');
      setNewPageColor('#6366f1');
      setShowNewPageModal(false);
    }
  };

  const handleSelectPage = (pageId: string) => {
    setCurrentPageId(pageId);
    setCurrentView('page');
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:relative inset-y-0 left-0 z-50 flex flex-col w-72 transition-transform duration-300 ease-in-out',
          darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200',
          'border-r',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:opacity-0'
        )}
      >
        {/* Header */}
        <div className={cn(
          'flex items-center justify-between p-4 border-b',
          darkMode ? 'border-slate-700' : 'border-gray-200'
        )}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
              <span className="text-white text-lg">📝</span>
            </div>
            <span className={cn(
              'font-bold text-xl',
              darkMode ? 'text-white' : 'text-gray-900'
            )}>
              NoteFlow
            </span>
          </div>
          <button
            onClick={toggleSidebar}
            className={cn(
              'p-2 rounded-lg lg:hidden',
              darkMode ? 'hover:bg-slate-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
            )}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <button
            onClick={() => { setCurrentView('today'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'today'
                ? 'bg-gradient-to-r from-orange-500/20 to-rose-500/20 text-orange-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <Sunrise size={18} />
            <span className="font-medium">Today</span>
          </button>

          <button
            onClick={() => { setCurrentView('all'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'all' && currentPageId === null
                ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <Home size={18} />
            <span className="font-medium">All Items</span>
          </button>

          <button
            onClick={() => { setCurrentView('notes'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'notes' && currentPageId === null
                ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <FileText size={18} />
            <span className="font-medium">Notes</span>
          </button>

          <button
            onClick={() => { setCurrentView('tasks'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'tasks' && currentPageId === null
                ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <CheckSquare size={18} />
            <span className="font-medium">Tasks</span>
          </button>

          <button
            onClick={() => { setCurrentView('favorites'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'favorites'
                ? 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <Star size={18} />
            <span className="font-medium">Favorites</span>
          </button>

          <button
            onClick={() => { setCurrentView('archive'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'archive'
                ? 'bg-gradient-to-r from-slate-500/20 to-gray-500/20 text-slate-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <Archive size={18} />
            <span className="font-medium">Archive</span>
          </button>

          <button
            onClick={() => { setCurrentView('trash'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'trash'
                ? 'bg-gradient-to-r from-red-500/20 to-rose-500/20 text-red-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <Trash2 size={18} />
            <span className="font-medium">Trash</span>
          </button>

          <button
            onClick={() => { setCurrentView('calendar'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'calendar'
                ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <Calendar size={18} />
            <span className="font-medium">Week View</span>
          </button>

          <button
            onClick={() => { setCurrentView('monthly-calendar'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'monthly-calendar'
                ? 'bg-gradient-to-r from-cyan-500/20 to-teal-500/20 text-cyan-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <Calendar size={18} />
            <span className="font-medium">Month View</span>
          </button>

          <button
            onClick={() => { setCurrentView('kanban'); setCurrentPageId(null); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              currentView === 'kanban'
                ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:bg-slate-800'
                  : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <LayoutGrid size={18} />
            <span className="font-medium">Kanban</span>
          </button>

          {/* Pages Section */}
          <div className="pt-4">
            <button
              onClick={() => setPagesExpanded(!pagesExpanded)}
              className={cn(
                'w-full flex items-center justify-between px-3 py-2 rounded-lg',
                darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              <span className="text-xs font-semibold uppercase tracking-wider">Pages</span>
              {pagesExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            {pagesExpanded && (
              <div className="mt-1 space-y-1">
                {pages.map(page => (
                  <div key={page.id} className="relative group">
                    <button
                      onClick={() => handleSelectPage(page.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                        currentPageId === page.id
                          ? 'shadow-sm'
                          : darkMode
                            ? 'text-gray-300 hover:bg-slate-800'
                            : 'text-gray-700 hover:bg-gray-100'
                      )}
                      style={{
                        backgroundColor: currentPageId === page.id ? `${page.color}20` : undefined,
                        color: currentPageId === page.id ? page.color : undefined,
                      }}
                    >
                      <span className="text-lg">{page.icon}</span>
                      <span className="font-medium truncate">{page.title}</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setContextMenuPage(contextMenuPage === page.id ? null : page.id);
                      }}
                      className={cn(
                        'absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity',
                        darkMode ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-200 text-gray-500'
                      )}
                    >
                      <MoreHorizontal size={14} />
                    </button>
                    {contextMenuPage === page.id && (
                      <div className={cn(
                        'absolute right-0 top-full mt-1 py-1 rounded-lg shadow-xl z-10 min-w-[120px]',
                        darkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                      )}>
                        <button
                          onClick={() => {
                            deletePage(page.id);
                            setContextMenuPage(null);
                          }}
                          className={cn(
                            'w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10'
                          )}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                <button
                  onClick={() => setShowNewPageModal(true)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                    darkMode
                      ? 'text-gray-500 hover:text-gray-300 hover:bg-slate-800'
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  )}
                >
                  <Plus size={18} />
                  <span className="font-medium">New Page</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Footer */}
        <div className={cn(
          'p-3 border-t',
          darkMode ? 'border-slate-700' : 'border-gray-200'
        )}>
          <button
            onClick={toggleDarkMode}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              darkMode
                ? 'text-gray-300 hover:bg-slate-800'
                : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span className="font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </aside>

      {/* New Page Modal */}
      {showNewPageModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={cn(
            'w-full max-w-md rounded-2xl p-6 shadow-2xl',
            darkMode ? 'bg-slate-800' : 'bg-white'
          )}>
            <h2 className={cn(
              'text-xl font-bold mb-4',
              darkMode ? 'text-white' : 'text-gray-900'
            )}>
              Create New Page
            </h2>

            <div className="space-y-4">
              <div>
                <label className={cn(
                  'block text-sm font-medium mb-2',
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                )}>
                  Page Title
                </label>
                <input
                  type="text"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder="Enter page title..."
                  className={cn(
                    'w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500',
                    darkMode
                      ? 'bg-slate-900 border-slate-600 text-white placeholder-gray-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                  )}
                  autoFocus
                />
              </div>

              <div>
                <label className={cn(
                  'block text-sm font-medium mb-2',
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                )}>
                  Icon
                </label>
                <div className="flex flex-wrap gap-2">
                  {PAGE_ICONS.map(icon => (
                    <button
                      key={icon}
                      onClick={() => setNewPageIcon(icon)}
                      className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-all',
                        newPageIcon === icon
                          ? 'bg-indigo-500/20 ring-2 ring-indigo-500'
                          : darkMode
                            ? 'bg-slate-700 hover:bg-slate-600'
                            : 'bg-gray-100 hover:bg-gray-200'
                      )}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={cn(
                  'block text-sm font-medium mb-2',
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                )}>
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {PAGE_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewPageColor(color)}
                      className={cn(
                        'w-8 h-8 rounded-full transition-all',
                        newPageColor === color ? 'ring-2 ring-offset-2 ring-offset-slate-800' : ''
                      )}
                      style={{ backgroundColor: color, boxShadow: newPageColor === color ? `0 0 0 2px ${color}` : undefined }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowNewPageModal(false)}
                className={cn(
                  'flex-1 px-4 py-2.5 rounded-xl font-medium transition-colors',
                  darkMode
                    ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePage}
                disabled={!newPageTitle.trim()}
                className="flex-1 px-4 py-2.5 rounded-xl font-medium bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Page
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
