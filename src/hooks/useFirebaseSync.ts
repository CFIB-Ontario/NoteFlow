import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  isFirebaseConfigured, 
  initializeFirebase,
  syncToFirebase, 
  fetchFromFirebase,
  subscribeToChanges,
  getLastSyncTime,
  checkOnlineStatus,
  SyncStatus
} from '../firebase';
import { Note, Task, Page, KanbanColumn } from '../types';

interface UseFirebaseSyncProps {
  notes: Note[];
  tasks: Task[];
  pages: Page[];
  kanbanColumns: KanbanColumn[];
  setNotes: (notes: Note[]) => void;
  setTasks: (tasks: Task[]) => void;
  setPages: (pages: Page[]) => void;
  setKanbanColumns: (columns: KanbanColumn[]) => void;
}

interface UseFirebaseSyncReturn {
  syncStatus: SyncStatus;
  lastSyncTime: Date | null;
  isConfigured: boolean;
  isOnline: boolean;
  syncNow: () => Promise<void>;
  pullFromCloud: () => Promise<void>;
  enableRealtime: () => void;
  disableRealtime: () => void;
  isRealtimeEnabled: boolean;
  syncError: string | null;
  pendingChanges: number;
}

export const useFirebaseSync = ({
  notes,
  tasks,
  pages,
  kanbanColumns,
  setNotes,
  setTasks,
  setPages,
  setKanbanColumns
}: UseFirebaseSyncProps): UseFirebaseSyncReturn => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(getLastSyncTime());
  const [isConfigured, setIsConfigured] = useState(false);
  const [isOnline, setIsOnline] = useState(checkOnlineStatus());
  const [isRealtimeEnabled, setIsRealtimeEnabled] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingChanges, setPendingChanges] = useState(0);
  
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const pendingChangesRef = useRef(0);
  const autoSyncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoadRef = useRef(true);
  const lastDataHashRef = useRef<string>('');

  // Create a hash of the current data to detect changes
  const getDataHash = useCallback(() => {
    return JSON.stringify({
      notes: notes.map(n => ({ id: n.id, updatedAt: n.updatedAt })),
      tasks: tasks.map(t => ({ id: t.id, updatedAt: t.updatedAt })),
      pages: pages.map(p => ({ id: p.id, updatedAt: p.updatedAt })),
      kanbanColumns: kanbanColumns.map(k => ({ id: k.id }))
    });
  }, [notes, tasks, pages, kanbanColumns]);

  // Check Firebase configuration on mount
  useEffect(() => {
    const configured = isFirebaseConfigured();
    setIsConfigured(configured);
    
    if (configured) {
      initializeFirebase();
      setSyncStatus(checkOnlineStatus() ? 'synced' : 'offline');
    }
  }, []);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (isConfigured && pendingChangesRef.current > 0) {
        setSyncStatus('syncing');
      }
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isConfigured]);

  // Track changes and auto-sync
  useEffect(() => {
    if (!isConfigured || isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      lastDataHashRef.current = getDataHash();
      return;
    }

    const currentHash = getDataHash();
    if (currentHash !== lastDataHashRef.current) {
      lastDataHashRef.current = currentHash;
      pendingChangesRef.current += 1;
      setPendingChanges(pendingChangesRef.current);
      
      // Auto-sync after 3 seconds of no changes
      if (autoSyncTimeoutRef.current) {
        clearTimeout(autoSyncTimeoutRef.current);
      }
      
      autoSyncTimeoutRef.current = setTimeout(() => {
        if (isOnline && pendingChangesRef.current > 0) {
          syncNow();
        }
      }, 3000);
    }
  }, [notes, tasks, pages, kanbanColumns, isConfigured, isOnline, getDataHash]);

  // Sync to Firebase
  const syncNow = useCallback(async () => {
    if (!isConfigured) {
      setSyncError('Firebase not configured');
      return;
    }

    if (!isOnline) {
      setSyncStatus('offline');
      setSyncError('No internet connection');
      return;
    }

    setSyncStatus('syncing');
    setSyncError(null);

    const result = await syncToFirebase(notes, tasks, pages, kanbanColumns);

    if (result.success) {
      setSyncStatus('synced');
      setLastSyncTime(new Date());
      pendingChangesRef.current = 0;
      setPendingChanges(0);
    } else {
      setSyncStatus('error');
      setSyncError(result.error || 'Sync failed');
    }
  }, [isConfigured, isOnline, notes, tasks, pages, kanbanColumns]);

  // Pull data from Firebase
  const pullFromCloud = useCallback(async () => {
    if (!isConfigured) {
      setSyncError('Firebase not configured');
      return;
    }

    if (!isOnline) {
      setSyncStatus('offline');
      setSyncError('No internet connection');
      return;
    }

    setSyncStatus('syncing');
    setSyncError(null);

    const result = await fetchFromFirebase();

    if (result.success && result.data) {
      // Only update if we got data
      if (result.data.notes.length > 0 || result.data.tasks.length > 0 || 
          result.data.pages.length > 0 || result.data.kanbanColumns.length > 0) {
        setNotes(result.data.notes);
        setTasks(result.data.tasks);
        setPages(result.data.pages);
        if (result.data.kanbanColumns.length > 0) {
          setKanbanColumns(result.data.kanbanColumns);
        }
      }
      setSyncStatus('synced');
      setLastSyncTime(new Date());
      pendingChangesRef.current = 0;
      setPendingChanges(0);
    } else {
      setSyncStatus('error');
      setSyncError(result.error || 'Failed to fetch data');
    }
  }, [isConfigured, isOnline, setNotes, setTasks, setPages, setKanbanColumns]);

  // Enable real-time sync
  const enableRealtime = useCallback(() => {
    if (!isConfigured || !isOnline) return;

    const unsubscribe = subscribeToChanges(
      (cloudNotes) => {
        if (cloudNotes.length > 0) {
          setNotes(cloudNotes);
        }
      },
      (cloudTasks) => {
        if (cloudTasks.length > 0) {
          setTasks(cloudTasks);
        }
      },
      (cloudPages) => {
        if (cloudPages.length > 0) {
          setPages(cloudPages);
        }
      },
      (cloudColumns) => {
        if (cloudColumns.length > 0) {
          setKanbanColumns(cloudColumns);
        }
      }
    );

    if (unsubscribe) {
      unsubscribeRef.current = unsubscribe;
      setIsRealtimeEnabled(true);
    }
  }, [isConfigured, isOnline, setNotes, setTasks, setPages, setKanbanColumns]);

  // Disable real-time sync
  const disableRealtime = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
    setIsRealtimeEnabled(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      if (autoSyncTimeoutRef.current) {
        clearTimeout(autoSyncTimeoutRef.current);
      }
    };
  }, []);

  return {
    syncStatus,
    lastSyncTime,
    isConfigured,
    isOnline,
    syncNow,
    pullFromCloud,
    enableRealtime,
    disableRealtime,
    isRealtimeEnabled,
    syncError,
    pendingChanges
  };
};
