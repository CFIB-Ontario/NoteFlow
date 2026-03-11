import { X, Keyboard, Command } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const shortcuts = [
  { category: 'General', items: [
    { keys: ['⌘', 'K'], description: 'Open search' },
    { keys: ['⌘', 'B'], description: 'Toggle sidebar' },
    { keys: ['⌘', 'D'], description: 'Toggle dark mode' },
    { keys: ['/'], description: 'Show keyboard shortcuts' },
    { keys: [','], description: 'Open settings' },
    { keys: ['Esc'], description: 'Close modal / Unfocus' },
  ]},
  { category: 'Actions', items: [
    { keys: ['⌘', '⇧', 'N'], description: 'Create new note' },
    { keys: ['⌘', '⇧', 'T'], description: 'Create new task' },
    { keys: ['⌘', 'Z'], description: 'Undo' },
    { keys: ['⌘', 'Y'], description: 'Redo' },
    { keys: ['⌘', '⇧', 'Z'], description: 'Redo (alternative)' },
    { keys: ['⌘', 'V'], description: 'Paste from clipboard' },
  ]},
  { category: 'Navigation', items: [
    { keys: ['1'], description: 'All items' },
    { keys: ['2'], description: 'Notes only' },
    { keys: ['3'], description: 'Tasks only' },
    { keys: ['4'], description: 'Favorites' },
    { keys: ['5'], description: 'Archive' },
  ]},
  { category: 'Focus', items: [
    { keys: ['⌘', '⇧', 'F'], description: 'Toggle focus mode' },
  ]},
];

export function KeyboardShortcutsModal({ isOpen, onClose }: KeyboardShortcutsModalProps) {
  const { darkMode } = useApp();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={cn(
        'relative w-full max-w-xl max-h-[85vh] rounded-2xl shadow-2xl overflow-hidden',
        darkMode ? 'bg-slate-900' : 'bg-white'
      )}>
        {/* Header */}
        <div className={cn(
          'flex items-center justify-between px-6 py-4 border-b',
          darkMode ? 'border-slate-700' : 'border-gray-200'
        )}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
              <Keyboard className="text-white" size={20} />
            </div>
            <h2 className={cn(
              'text-lg font-semibold',
              darkMode ? 'text-white' : 'text-gray-900'
            )}>
              Keyboard Shortcuts
            </h2>
          </div>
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

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-80px)]">
          <div className="space-y-6">
            {shortcuts.map(section => (
              <div key={section.category}>
                <h3 className={cn(
                  'text-sm font-semibold uppercase tracking-wider mb-3',
                  darkMode ? 'text-gray-500' : 'text-gray-400'
                )}>
                  {section.category}
                </h3>
                <div className="space-y-2">
                  {section.items.map((shortcut, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        'flex items-center justify-between py-2 px-3 rounded-lg',
                        darkMode ? 'bg-slate-800/50' : 'bg-gray-50'
                      )}
                    >
                      <span className={cn(
                        'text-sm',
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      )}>
                        {shortcut.description}
                      </span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, keyIdx) => (
                          <kbd
                            key={keyIdx}
                            className={cn(
                              'inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 text-xs font-medium rounded border',
                              darkMode
                                ? 'bg-slate-700 border-slate-600 text-gray-300'
                                : 'bg-white border-gray-300 text-gray-700 shadow-sm'
                            )}
                          >
                            {key === '⌘' ? (
                              <Command size={12} />
                            ) : (
                              key
                            )}
                          </kbd>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className={cn(
            'mt-6 p-4 rounded-xl text-sm',
            darkMode ? 'bg-slate-800 text-gray-400' : 'bg-gray-100 text-gray-500'
          )}>
            <p>
              <strong>Tip:</strong> On Windows/Linux, use <kbd className={cn(
                'px-1 py-0.5 rounded text-xs',
                darkMode ? 'bg-slate-700 text-gray-300' : 'bg-white text-gray-700'
              )}>Ctrl</kbd> instead of <Command size={12} className="inline" />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
