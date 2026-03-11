import {
  Undo2,
  Redo2,
  Clipboard,
  Settings,
  Keyboard,
  Download,
  Focus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';

interface CommandBarProps {
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
}

export function CommandBar({ onOpenSettings, onOpenShortcuts }: CommandBarProps) {
  const {
    darkMode,
    canUndo,
    canRedo,
    undo,
    redo,
    clipboard,
    pasteFromClipboard,
    clearClipboard,
    focusMode,
    toggleFocusMode,
    currentPageId,
    exportData,
  } = useApp();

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

  return (
    <div className={cn(
      'flex items-center gap-1 px-2 py-1.5 rounded-xl',
      darkMode ? 'bg-slate-800/50' : 'bg-gray-100'
    )}>
      {/* Undo */}
      <button
        onClick={undo}
        disabled={!canUndo}
        title="Undo (Ctrl+Z)"
        className={cn(
          'p-2 rounded-lg transition-all',
          canUndo
            ? darkMode
              ? 'text-gray-300 hover:bg-slate-700 hover:text-white'
              : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
            : 'text-gray-500/50 cursor-not-allowed'
        )}
      >
        <Undo2 size={18} />
      </button>

      {/* Redo */}
      <button
        onClick={redo}
        disabled={!canRedo}
        title="Redo (Ctrl+Y)"
        className={cn(
          'p-2 rounded-lg transition-all',
          canRedo
            ? darkMode
              ? 'text-gray-300 hover:bg-slate-700 hover:text-white'
              : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
            : 'text-gray-500/50 cursor-not-allowed'
        )}
      >
        <Redo2 size={18} />
      </button>

      {/* Divider */}
      <div className={cn(
        'w-px h-6 mx-1',
        darkMode ? 'bg-slate-700' : 'bg-gray-300'
      )} />

      {/* Paste */}
      <button
        onClick={() => pasteFromClipboard(currentPageId)}
        disabled={!clipboard.data}
        title="Paste (Ctrl+V)"
        className={cn(
          'p-2 rounded-lg transition-all relative',
          clipboard.data
            ? darkMode
              ? 'text-gray-300 hover:bg-slate-700 hover:text-white'
              : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
            : 'text-gray-500/50 cursor-not-allowed'
        )}
      >
        <Clipboard size={18} />
        {clipboard.data && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-indigo-500 rounded-full" />
        )}
      </button>

      {/* Clear clipboard */}
      {clipboard.data && (
        <button
          onClick={clearClipboard}
          title="Clear clipboard"
          className={cn(
            'p-2 rounded-lg transition-all text-xs',
            darkMode
              ? 'text-gray-400 hover:bg-slate-700 hover:text-white'
              : 'text-gray-500 hover:bg-gray-200 hover:text-gray-900'
          )}
        >
          ✕
        </button>
      )}

      {/* Divider */}
      <div className={cn(
        'w-px h-6 mx-1',
        darkMode ? 'bg-slate-700' : 'bg-gray-300'
      )} />

      {/* Focus mode */}
      <button
        onClick={toggleFocusMode}
        title="Focus Mode (Ctrl+Shift+F)"
        className={cn(
          'p-2 rounded-lg transition-all',
          focusMode
            ? 'text-indigo-400 bg-indigo-500/20'
            : darkMode
              ? 'text-gray-300 hover:bg-slate-700 hover:text-white'
              : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
        )}
      >
        <Focus size={18} />
      </button>

      {/* Export */}
      <button
        onClick={handleExport}
        title="Quick Export"
        className={cn(
          'p-2 rounded-lg transition-all',
          darkMode
            ? 'text-gray-300 hover:bg-slate-700 hover:text-white'
            : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
        )}
      >
        <Download size={18} />
      </button>

      {/* Divider */}
      <div className={cn(
        'w-px h-6 mx-1',
        darkMode ? 'bg-slate-700' : 'bg-gray-300'
      )} />

      {/* Shortcuts */}
      <button
        onClick={onOpenShortcuts}
        title="Keyboard Shortcuts (/)"
        className={cn(
          'p-2 rounded-lg transition-all',
          darkMode
            ? 'text-gray-300 hover:bg-slate-700 hover:text-white'
            : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
        )}
      >
        <Keyboard size={18} />
      </button>

      {/* Settings */}
      <button
        onClick={onOpenSettings}
        title="Settings (,)"
        className={cn(
          'p-2 rounded-lg transition-all',
          darkMode
            ? 'text-gray-300 hover:bg-slate-700 hover:text-white'
            : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
        )}
      >
        <Settings size={18} />
      </button>
    </div>
  );
}
