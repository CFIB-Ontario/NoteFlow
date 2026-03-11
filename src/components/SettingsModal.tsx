import { useState, useRef } from 'react';
import {
  X,
  Settings,
  Palette,
  Download,
  Upload,
  Trash2,
  Moon,
  Sun,
  Eye,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';
import { NOTE_COLORS, TAG_COLORS } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const {
    darkMode,
    settings,
    tags,
    templates,
    trash,
    updateSettings,
    toggleDarkMode,
    createTag,
    deleteTag,
    deleteTemplate,
    emptyTrash,
    exportData,
    importData,
    getStatistics,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'general' | 'tags' | 'templates' | 'data' | 'stats'>('general');
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [importSuccess, setImportSuccess] = useState<boolean | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = getStatistics();

  if (!isOpen) return null;

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noteflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importData(content);
      setImportSuccess(success);
      setTimeout(() => setImportSuccess(null), 3000);
    };
    reader.readAsText(file);
  };

  const handleCreateTag = () => {
    if (newTagName.trim()) {
      createTag(newTagName.trim(), newTagColor);
      setNewTagName('');
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'tags', label: 'Tags', icon: Palette },
    { id: 'templates', label: 'Templates', icon: Eye },
    { id: 'data', label: 'Data', icon: Download },
    { id: 'stats', label: 'Statistics', icon: Eye },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={cn(
        'relative w-full max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl flex overflow-hidden',
        darkMode ? 'bg-slate-900' : 'bg-white'
      )}>
        {/* Sidebar */}
        <div className={cn(
          'w-48 flex-shrink-0 p-4 border-r',
          darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-gray-200 bg-gray-50'
        )}>
          <div className="flex items-center gap-2 mb-6">
            <Settings className="text-indigo-500" size={20} />
            <h2 className={cn(
              'font-semibold',
              darkMode ? 'text-white' : 'text-gray-900'
            )}>
              Settings
            </h2>
          </div>

          <nav className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                  activeTab === tab.id
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : darkMode
                      ? 'text-gray-400 hover:bg-slate-700 hover:text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className={cn(
            'flex items-center justify-between px-6 py-4 border-b flex-shrink-0',
            darkMode ? 'border-slate-700' : 'border-gray-200'
          )}>
            <h3 className={cn(
              'font-semibold capitalize',
              darkMode ? 'text-white' : 'text-gray-900'
            )}>
              {activeTab}
            </h3>
            <button
              onClick={onClose}
              className={cn(
                'p-2 rounded-lg transition-colors',
                darkMode ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
              )}
            >
              <X size={20} />
            </button>
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'general' && (
              <div className="space-y-6">
                {/* Theme */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                      Theme
                    </h4>
                    <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      Switch between dark and light mode
                    </p>
                  </div>
                  <button
                    onClick={toggleDarkMode}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors',
                      darkMode
                        ? 'bg-slate-700 text-white hover:bg-slate-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    )}
                  >
                    {darkMode ? <Moon size={16} /> : <Sun size={16} />}
                    {darkMode ? 'Dark' : 'Light'}
                  </button>
                </div>

                {/* Default note color */}
                <div>
                  <h4 className={cn('font-medium mb-3', darkMode ? 'text-white' : 'text-gray-900')}>
                    Default Note Color
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {NOTE_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => updateSettings({ defaultNoteColor: color })}
                        className={cn(
                          'w-8 h-8 rounded-full border-2 transition-transform hover:scale-110',
                          settings.defaultNoteColor === color
                            ? 'border-indigo-500 scale-110'
                            : 'border-transparent'
                        )}
                        style={{ backgroundColor: color }}
                      >
                        {settings.defaultNoteColor === color && (
                          <Check size={16} className="mx-auto text-indigo-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Default task priority */}
                <div>
                  <h4 className={cn('font-medium mb-3', darkMode ? 'text-white' : 'text-gray-900')}>
                    Default Task Priority
                  </h4>
                  <div className="flex gap-2">
                    {(['low', 'medium', 'high'] as const).map(priority => (
                      <button
                        key={priority}
                        onClick={() => updateSettings({ defaultTaskPriority: priority })}
                        className={cn(
                          'px-4 py-2 rounded-lg text-sm capitalize transition-colors',
                          settings.defaultTaskPriority === priority
                            ? priority === 'low'
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500'
                              : priority === 'medium'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500'
                                : 'bg-red-500/20 text-red-400 border border-red-500'
                            : darkMode
                              ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        )}
                      >
                        {priority}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        Confirm Delete
                      </h4>
                      <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        Ask for confirmation before deleting items
                      </p>
                    </div>
                    <button
                      onClick={() => updateSettings({ confirmDelete: !settings.confirmDelete })}
                      className={cn(
                        'w-12 h-6 rounded-full transition-colors relative',
                        settings.confirmDelete ? 'bg-indigo-500' : darkMode ? 'bg-slate-600' : 'bg-gray-300'
                      )}
                    >
                      <div className={cn(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                        settings.confirmDelete ? 'translate-x-7' : 'translate-x-1'
                      )} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        Show Word Count
                      </h4>
                      <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        Display word count in notes
                      </p>
                    </div>
                    <button
                      onClick={() => updateSettings({ showWordCount: !settings.showWordCount })}
                      className={cn(
                        'w-12 h-6 rounded-full transition-colors relative',
                        settings.showWordCount ? 'bg-indigo-500' : darkMode ? 'bg-slate-600' : 'bg-gray-300'
                      )}
                    >
                      <div className={cn(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                        settings.showWordCount ? 'translate-x-7' : 'translate-x-1'
                      )} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        Sound Effects
                      </h4>
                      <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        Play sounds on actions
                      </p>
                    </div>
                    <button
                      onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                      className={cn(
                        'w-12 h-6 rounded-full transition-colors relative',
                        settings.soundEnabled ? 'bg-indigo-500' : darkMode ? 'bg-slate-600' : 'bg-gray-300'
                      )}
                    >
                      <div className={cn(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                        settings.soundEnabled ? 'translate-x-7' : 'translate-x-1'
                      )} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        Compact Mode
                      </h4>
                      <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        Show more items in less space
                      </p>
                    </div>
                    <button
                      onClick={() => updateSettings({ compactMode: !settings.compactMode })}
                      className={cn(
                        'w-12 h-6 rounded-full transition-colors relative',
                        settings.compactMode ? 'bg-indigo-500' : darkMode ? 'bg-slate-600' : 'bg-gray-300'
                      )}
                    >
                      <div className={cn(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                        settings.compactMode ? 'translate-x-7' : 'translate-x-1'
                      )} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'tags' && (
              <div className="space-y-6">
                {/* Create tag */}
                <div>
                  <h4 className={cn('font-medium mb-3', darkMode ? 'text-white' : 'text-gray-900')}>
                    Create New Tag
                  </h4>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      placeholder="Tag name"
                      className={cn(
                        'flex-1 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500',
                        darkMode
                          ? 'bg-slate-800 text-white placeholder-gray-500'
                          : 'bg-gray-100 text-gray-900 placeholder-gray-400'
                      )}
                    />
                    <button
                      onClick={handleCreateTag}
                      className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {TAG_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setNewTagColor(color)}
                        className={cn(
                          'w-6 h-6 rounded-full border-2 transition-transform hover:scale-110',
                          newTagColor === color ? 'border-white scale-110' : 'border-transparent'
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Existing tags */}
                <div>
                  <h4 className={cn('font-medium mb-3', darkMode ? 'text-white' : 'text-gray-900')}>
                    Your Tags
                  </h4>
                  {tags.length === 0 ? (
                    <p className={cn('text-sm', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                      No tags created yet
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {tags.map(tag => (
                        <div
                          key={tag.id}
                          className={cn(
                            'flex items-center justify-between px-4 py-3 rounded-lg',
                            darkMode ? 'bg-slate-800' : 'bg-gray-100'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: tag.color }}
                            />
                            <span className={darkMode ? 'text-white' : 'text-gray-900'}>
                              {tag.name}
                            </span>
                          </div>
                          <button
                            onClick={() => deleteTag(tag.id)}
                            className="p-1 text-red-400 hover:bg-red-500/20 rounded transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'templates' && (
              <div className="space-y-6">
                <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                  Create templates by saving existing notes or tasks as templates.
                </p>

                {templates.length === 0 ? (
                  <div className={cn(
                    'text-center py-12 rounded-xl',
                    darkMode ? 'bg-slate-800/50' : 'bg-gray-50'
                  )}>
                    <Eye className={cn('mx-auto mb-4', darkMode ? 'text-gray-600' : 'text-gray-300')} size={48} />
                    <p className={cn('text-sm', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                      No templates yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {templates.map(template => (
                      <div
                        key={template.id}
                        className={cn(
                          'flex items-center justify-between px-4 py-3 rounded-lg',
                          darkMode ? 'bg-slate-800' : 'bg-gray-100'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{template.icon}</span>
                          <div>
                            <span className={darkMode ? 'text-white' : 'text-gray-900'}>
                              {template.name}
                            </span>
                            <span className={cn(
                              'ml-2 text-xs px-2 py-0.5 rounded-full',
                              template.type === 'note'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-blue-500/20 text-blue-400'
                            )}>
                              {template.type}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteTemplate(template.id)}
                          className="p-1 text-red-400 hover:bg-red-500/20 rounded transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-6">
                {/* Export */}
                <div className={cn(
                  'p-4 rounded-xl',
                  darkMode ? 'bg-slate-800' : 'bg-gray-100'
                )}>
                  <div className="flex items-start gap-4">
                    <Download className="text-indigo-400 mt-1" size={24} />
                    <div className="flex-1">
                      <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        Export Data
                      </h4>
                      <p className={cn('text-sm mt-1 mb-4', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        Download all your notes, tasks, and settings as a JSON file
                      </p>
                      <button
                        onClick={handleExport}
                        className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                      >
                        Export All Data
                      </button>
                    </div>
                  </div>
                </div>

                {/* Import */}
                <div className={cn(
                  'p-4 rounded-xl',
                  darkMode ? 'bg-slate-800' : 'bg-gray-100'
                )}>
                  <div className="flex items-start gap-4">
                    <Upload className="text-emerald-400 mt-1" size={24} />
                    <div className="flex-1">
                      <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        Import Data
                      </h4>
                      <p className={cn('text-sm mt-1 mb-4', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        Restore from a previously exported JSON file
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json"
                        onChange={handleImport}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                      >
                        Import Data
                      </button>
                      {importSuccess !== null && (
                        <p className={cn(
                          'mt-2 text-sm',
                          importSuccess ? 'text-emerald-400' : 'text-red-400'
                        )}>
                          {importSuccess ? 'Data imported successfully!' : 'Failed to import data'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Trash */}
                <div className={cn(
                  'p-4 rounded-xl border-2 border-dashed',
                  darkMode ? 'border-red-500/30 bg-red-500/5' : 'border-red-200 bg-red-50'
                )}>
                  <div className="flex items-start gap-4">
                    <Trash2 className="text-red-400 mt-1" size={24} />
                    <div className="flex-1">
                      <h4 className={cn('font-medium', darkMode ? 'text-white' : 'text-gray-900')}>
                        Empty Trash
                      </h4>
                      <p className={cn('text-sm mt-1 mb-4', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        Permanently delete all {trash.length} items in trash
                      </p>
                      <button
                        onClick={emptyTrash}
                        disabled={trash.length === 0}
                        className={cn(
                          'px-4 py-2 rounded-lg transition-colors',
                          trash.length > 0
                            ? 'bg-red-500 text-white hover:bg-red-600'
                            : 'bg-gray-500/50 text-gray-400 cursor-not-allowed'
                        )}
                      >
                        Empty Trash
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'stats' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className={cn(
                    'p-4 rounded-xl',
                    darkMode ? 'bg-slate-800' : 'bg-gray-100'
                  )}>
                    <div className="text-3xl font-bold text-indigo-400">{stats.totalNotes}</div>
                    <div className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      Total Notes
                    </div>
                  </div>
                  <div className={cn(
                    'p-4 rounded-xl',
                    darkMode ? 'bg-slate-800' : 'bg-gray-100'
                  )}>
                    <div className="text-3xl font-bold text-emerald-400">{stats.totalTasks}</div>
                    <div className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      Total Tasks
                    </div>
                  </div>
                  <div className={cn(
                    'p-4 rounded-xl',
                    darkMode ? 'bg-slate-800' : 'bg-gray-100'
                  )}>
                    <div className="text-3xl font-bold text-amber-400">{stats.completedTasks}</div>
                    <div className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      Completed Tasks
                    </div>
                  </div>
                  <div className={cn(
                    'p-4 rounded-xl',
                    darkMode ? 'bg-slate-800' : 'bg-gray-100'
                  )}>
                    <div className="text-3xl font-bold text-pink-400">{stats.totalWords.toLocaleString()}</div>
                    <div className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      Total Words
                    </div>
                  </div>
                </div>

                {stats.totalTasks > 0 && (
                  <div className={cn(
                    'p-4 rounded-xl',
                    darkMode ? 'bg-slate-800' : 'bg-gray-100'
                  )}>
                    <h4 className={cn('font-medium mb-3', darkMode ? 'text-white' : 'text-gray-900')}>
                      Task Completion Rate
                    </h4>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-4 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                          style={{ width: `${(stats.completedTasks / stats.totalTasks) * 100}%` }}
                        />
                      </div>
                      <span className={cn('text-lg font-bold', darkMode ? 'text-white' : 'text-gray-900')}>
                        {Math.round((stats.completedTasks / stats.totalTasks) * 100)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
