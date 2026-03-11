import { useState, useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { MainContent } from './components/MainContent';
import { SettingsModal } from './components/SettingsModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useFirebaseSync } from './hooks/useFirebaseSync';
import { cn } from './utils/cn';

function AppContent() {
  const { 
    darkMode, 
    focusMode, 
    createNote, 
    createTask, 
    currentPageId,
    notes,
    tasks,
    pages,
    kanbanColumns,
    setNotes,
    setTasks,
    setPages,
    setKanbanColumnsData
  } = useApp();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  
  // Firebase sync
  const firebaseSync = useFirebaseSync({
    notes,
    tasks,
    pages,
    kanbanColumns,
    setNotes,
    setTasks,
    setPages,
    setKanbanColumns: setKanbanColumnsData
  });

  // Register search callback
  const handleSearch = useCallback(() => {
    // Find and click the search input
    const searchInput = document.querySelector('[data-search-input]') as HTMLInputElement;
    if (searchInput) {
      searchInput.focus();
    }
  }, []);

  const handleNewNote = useCallback(() => {
    createNote(currentPageId);
  }, [createNote, currentPageId]);

  const handleNewTask = useCallback(() => {
    createTask(currentPageId);
  }, [createTask, currentPageId]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onSearch: handleSearch,
    onNewNote: handleNewNote,
    onNewTask: handleNewTask,
    onToggleSettings: () => setSettingsOpen(prev => !prev),
    onToggleHelp: () => setShortcutsOpen(prev => !prev),
  });

  return (
    <div className={cn(
      'flex min-h-screen transition-colors duration-300',
      darkMode ? 'dark bg-slate-950' : 'bg-gray-50'
    )}>
      {!focusMode && <Sidebar />}
      <MainContent 
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        firebaseSync={firebaseSync}
      />
      <SettingsModal 
        isOpen={settingsOpen} 
        onClose={() => setSettingsOpen(false)} 
      />
      <KeyboardShortcutsModal 
        isOpen={shortcutsOpen} 
        onClose={() => setShortcutsOpen(false)} 
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
