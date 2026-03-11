import { useEffect, useRef, useState, useCallback } from 'react';
import { Note, Task, Page, KanbanColumn } from '../types';
import { 
  syncToFirebase, 
  subscribeToChanges, 
  isFirebaseConfigured
} from '../firebase/index';

export type SyncStatus = 'synced' | 'syncing' | 'error' | 'offline';

interface UseAutoSyncProps {
  notes: Note[];
  tasks: Task[];
  pages: Page[];
  kanbanColumns: KanbanColumn[];
  setNotes: (notes: Note[]) => void;
  setTasks: (tasks: Task[]) => void;
  setPages: (pages: Page[]) => void;
  setKanbanColumns: (columns: KanbanColumn[]) => void;
}

export const useAutoSync = ({
  notes,
  tasks,
  pages,
  kanbanColumns,
  setNotes,
  setTasks,
  setPages,
  setKanbanColumns
}: UseAutoSyncProps) => {
  const [status, setStatus] = useState<SyncStatus>('offline');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const isReceivingUpdate = useRef(false);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncedDataRef = useRef<string>('');
  const isInitializedRef = useRef(false);

  // Check if Firebase is configured
  const isConfigured = isFirebaseConfigured();

  // Generate a hash of current data to detect changes
  const getDataHash = useCallback(() => {
    return JSON.stringify({
      notes: notes.map(n => ({ id: n.id, updatedAt: n.updatedAt })),
      tasks: tasks.map(t => ({ id: t.id, updatedAt: t.updatedAt })),
      pages: pages.map(p => ({ id: p.id, updatedAt: p.updatedAt })),
      kanbanColumns: kanbanColumns.map(k => ({ id: k.id }))
    });
  }, [notes, tasks, pages, kanbanColumns]);

  // Auto-sync to Firebase when data changes
  const syncData = useCallback(async () => {
    if (!isConfigured || !isOnline || isReceivingUpdate.current) {
      return;
    }

    const currentHash = getDataHash();
    if (currentHash === lastSyncedDataRef.current) {
      return; // No changes to sync
    }

    setStatus('syncing');

    try {
      const result = await syncToFirebase(notes, tasks, pages, kanbanColumns);
      
      if (result.success) {
        lastSyncedDataRef.current = currentHash;
        setStatus('synced');
      } else {
        console.error('Sync failed:', result.error);
        setStatus('error');
      }
    } catch (error) {
      console.error('Sync error:', error);
      setStatus('error');
    }
  }, [isConfigured, isOnline, notes, tasks, pages, kanbanColumns, getDataHash]);

  // Debounced sync - waits 1 second after last change before syncing
  useEffect(() => {
    if (!isConfigured || !isOnline) {
      return;
    }

    // Don't sync during initial load or while receiving updates
    if (!isInitializedRef.current || isReceivingUpdate.current) {
      return;
    }

    // Clear existing timeout
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    // Set new timeout for debounced sync
    syncTimeoutRef.current = setTimeout(() => {
      syncData();
    }, 1000); // 1 second debounce

    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [notes, tasks, pages, kanbanColumns, syncData, isConfigured, isOnline]);

  // Set up real-time listeners for incoming changes
  useEffect(() => {
    if (!isConfigured) {
      setStatus('offline');
      return;
    }

    if (!isOnline) {
      setStatus('offline');
      return;
    }

    // Subscribe to real-time changes from Firebase
    const unsubscribe = subscribeToChanges(
      (incomingNotes) => {
        if (incomingNotes.length > 0 || notes.length === 0) {
          isReceivingUpdate.current = true;
          setNotes(incomingNotes);
          setTimeout(() => {
            isReceivingUpdate.current = false;
            isInitializedRef.current = true;
          }, 500);
        }
      },
      (incomingTasks) => {
        if (incomingTasks.length > 0 || tasks.length === 0) {
          isReceivingUpdate.current = true;
          setTasks(incomingTasks);
          setTimeout(() => {
            isReceivingUpdate.current = false;
            isInitializedRef.current = true;
          }, 500);
        }
      },
      (incomingPages) => {
        if (incomingPages.length > 0 || pages.length === 0) {
          isReceivingUpdate.current = true;
          setPages(incomingPages);
          setTimeout(() => {
            isReceivingUpdate.current = false;
            isInitializedRef.current = true;
          }, 500);
        }
      },
      (incomingColumns) => {
        if (incomingColumns.length > 0) {
          isReceivingUpdate.current = true;
          setKanbanColumns(incomingColumns);
          setTimeout(() => {
            isReceivingUpdate.current = false;
            isInitializedRef.current = true;
          }, 500);
        }
      }
    );

    setStatus('synced');
    
    // Mark as initialized after a short delay
    setTimeout(() => {
      isInitializedRef.current = true;
    }, 2000);

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [isConfigured, isOnline]); // Only re-subscribe when these change

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setStatus('syncing');
      // Sync data when coming back online
      setTimeout(syncData, 500);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (!navigator.onLine) {
      setStatus('offline');
    } else if (!isConfigured) {
      setStatus('offline');
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncData, isConfigured]);

  return {
    status,
    isOnline,
    isConfigured
  };
};
