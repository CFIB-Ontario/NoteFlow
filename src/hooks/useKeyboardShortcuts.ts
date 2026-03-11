import { useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';

export function useKeyboardShortcuts(callbacks: {
  onNewNote?: () => void;
  onNewTask?: () => void;
  onSearch?: () => void;
  onToggleSettings?: () => void;
  onToggleHelp?: () => void;
}) {
  const {
    undo,
    redo,
    canUndo,
    canRedo,
    toggleSidebar,
    toggleDarkMode,
    toggleFocusMode,
    pasteFromClipboard,
    clipboard,
    currentPageId,
    setCurrentView,
  } = useApp();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const isInputFocused = 
      document.activeElement?.tagName === 'INPUT' ||
      document.activeElement?.tagName === 'TEXTAREA' ||
      document.activeElement?.getAttribute('contenteditable') === 'true';

    // Global shortcuts (work even in inputs for specific keys)
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
      switch (e.key.toLowerCase()) {
        case 'z':
          if (!isInputFocused && canUndo) {
            e.preventDefault();
            undo();
          }
          break;
        case 'y':
          if (!isInputFocused && canRedo) {
            e.preventDefault();
            redo();
          }
          break;
        case 'k':
          e.preventDefault();
          callbacks.onSearch?.();
          break;
        case 'b':
          if (!isInputFocused) {
            e.preventDefault();
            toggleSidebar();
          }
          break;
        case 'd':
          if (!isInputFocused) {
            e.preventDefault();
            toggleDarkMode();
          }
          break;
        case 'v':
          if (!isInputFocused && clipboard.data) {
            e.preventDefault();
            pasteFromClipboard(currentPageId);
          }
          break;
      }
    }

    // Ctrl+Shift shortcuts
    if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
      switch (e.key.toLowerCase()) {
        case 'z':
          if (!isInputFocused && canRedo) {
            e.preventDefault();
            redo();
          }
          break;
        case 'n':
          e.preventDefault();
          callbacks.onNewNote?.();
          break;
        case 't':
          e.preventDefault();
          callbacks.onNewTask?.();
          break;
        case 'f':
          e.preventDefault();
          toggleFocusMode();
          break;
      }
    }

    // Single key shortcuts (only when not in input)
    if (!isInputFocused && !e.ctrlKey && !e.metaKey && !e.altKey) {
      switch (e.key.toLowerCase()) {
        case '/':
        case '?':
          e.preventDefault();
          callbacks.onToggleHelp?.();
          break;
        case ',':
          e.preventDefault();
          callbacks.onToggleSettings?.();
          break;
        case '1':
          e.preventDefault();
          setCurrentView('all');
          break;
        case '2':
          e.preventDefault();
          setCurrentView('notes');
          break;
        case '3':
          e.preventDefault();
          setCurrentView('tasks');
          break;
        case '4':
          e.preventDefault();
          setCurrentView('favorites');
          break;
        case '5':
          e.preventDefault();
          setCurrentView('archive');
          break;
        case 'escape':
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          break;
      }
    }
  }, [
    canUndo, canRedo, undo, redo, toggleSidebar, toggleDarkMode, toggleFocusMode,
    pasteFromClipboard, clipboard, currentPageId, setCurrentView, callbacks
  ]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return {
    shortcuts: [
      { key: '⌘/Ctrl + Z', description: 'Undo' },
      { key: '⌘/Ctrl + Y', description: 'Redo' },
      { key: '⌘/Ctrl + Shift + Z', description: 'Redo (alternative)' },
      { key: '⌘/Ctrl + K', description: 'Search' },
      { key: '⌘/Ctrl + B', description: 'Toggle sidebar' },
      { key: '⌘/Ctrl + D', description: 'Toggle dark mode' },
      { key: '⌘/Ctrl + Shift + N', description: 'New note' },
      { key: '⌘/Ctrl + Shift + T', description: 'New task' },
      { key: '⌘/Ctrl + Shift + F', description: 'Toggle focus mode' },
      { key: '⌘/Ctrl + V', description: 'Paste from clipboard' },
      { key: '/', description: 'Show keyboard shortcuts' },
      { key: ',', description: 'Open settings' },
      { key: '1-5', description: 'Switch views' },
      { key: 'Escape', description: 'Unfocus current element' },
    ],
  };
}
