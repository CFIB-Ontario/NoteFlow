import { initializeApp, FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  Firestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
  Timestamp,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
// setDoc is used in syncToFirebase
import firebaseConfig from './config';
import { Note, Task, Page, KanbanColumn } from '../types';

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

// Check if Firebase is configured
export const isFirebaseConfigured = (): boolean => {
  return (
    firebaseConfig.apiKey !== "YOUR_API_KEY" &&
    firebaseConfig.projectId !== "YOUR_PROJECT_ID" &&
    firebaseConfig.apiKey !== "" &&
    firebaseConfig.projectId !== ""
  );
};

// Initialize Firebase
export const initializeFirebase = (): { app: FirebaseApp; db: Firestore } | null => {
  if (!isFirebaseConfigured()) {
    console.warn('Firebase is not configured. Please add your Firebase credentials.');
    return null;
  }

  try {
    if (!app) {
      app = initializeApp(firebaseConfig);
      db = getFirestore(app);
    }
    return { app, db: db! };
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    return null;
  }
};

// Get Firestore instance
export const getDb = (): Firestore | null => {
  if (!db) {
    const result = initializeFirebase();
    return result?.db || null;
  }
  return db;
};

// Use a FIXED user ID so all your devices share the same data
// This is tied to your Firebase project - all devices using this app will share data
const SHARED_USER_ID = 'noteflow_shared_user';

// Get the shared user ID (same for all devices)
export const getUserId = (): string => {
  return SHARED_USER_ID;
};

// Get sync code (for display purposes)
export const getSyncCode = (): string => {
  return 'SHARED';
};

// Collection paths
const getCollectionPath = (collectionName: string): string => {
  return `users/${getUserId()}/${collectionName}`;
};

// Sync status types
export type SyncStatus = 'synced' | 'syncing' | 'error' | 'offline';

// Convert Date to Firestore-safe format
const dateToFirestore = (date: Date | string): string => {
  if (date instanceof Date) {
    return date.toISOString();
  }
  return date;
};

// Convert data for Firestore (handle Date objects)
const prepareForFirestore = <T extends Record<string, any>>(data: T): T => {
  const prepared: any = { ...data };
  
  if (prepared.createdAt) {
    prepared.createdAt = dateToFirestore(prepared.createdAt);
  }
  if (prepared.updatedAt) {
    prepared.updatedAt = dateToFirestore(prepared.updatedAt);
  }
  if (prepared.dueDate) {
    prepared.dueDate = dateToFirestore(prepared.dueDate);
  }
  if (prepared.reminder) {
    prepared.reminder = dateToFirestore(prepared.reminder);
  }
  
  return prepared;
};

// Sync all data to Firebase
export const syncToFirebase = async (
  notes: Note[],
  tasks: Task[],
  pages: Page[],
  kanbanColumns: KanbanColumn[]
): Promise<{ success: boolean; error?: string }> => {
  const firestore = getDb();
  
  if (!firestore) {
    return { success: false, error: 'Firebase not configured' };
  }

  try {
    const batch = writeBatch(firestore);
    const userId = getUserId();

    // Sync notes
    for (const note of notes) {
      const noteRef = doc(firestore, getCollectionPath('notes'), note.id);
      batch.set(noteRef, prepareForFirestore(note));
    }

    // Sync tasks
    for (const task of tasks) {
      const taskRef = doc(firestore, getCollectionPath('tasks'), task.id);
      batch.set(taskRef, prepareForFirestore(task));
    }

    // Sync pages
    for (const page of pages) {
      const pageRef = doc(firestore, getCollectionPath('pages'), page.id);
      batch.set(pageRef, prepareForFirestore(page));
    }

    // Sync kanban columns
    for (const column of kanbanColumns) {
      const columnRef = doc(firestore, getCollectionPath('kanbanColumns'), column.id);
      batch.set(columnRef, column);
    }

    // Sync metadata
    const metaRef = doc(firestore, 'users', userId);
    batch.set(metaRef, {
      lastSync: Timestamp.now(),
      noteCount: notes.length,
      taskCount: tasks.length,
      pageCount: pages.length,
      syncCode: getSyncCode()
    }, { merge: true });

    await batch.commit();
    
    // Update last sync time
    localStorage.setItem('noteflow_last_sync', new Date().toISOString());
    
    console.log('✅ Synced to Firebase successfully');
    return { success: true };
  } catch (error: any) {
    console.error('Error syncing to Firebase:', error);
    return { success: false, error: error.message || 'Sync failed' };
  }
};

// Fetch all data from Firebase
export const fetchFromFirebase = async (): Promise<{
  success: boolean;
  data?: {
    notes: Note[];
    tasks: Task[];
    pages: Page[];
    kanbanColumns: KanbanColumn[];
  };
  error?: string;
}> => {
  const firestore = getDb();
  
  if (!firestore) {
    return { success: false, error: 'Firebase not configured' };
  }

  try {
    console.log('📥 Fetching from Firebase, user:', getUserId());
    
    // Fetch notes
    const notesSnapshot = await getDocs(collection(firestore, getCollectionPath('notes')));
    const notes: Note[] = [];
    notesSnapshot.forEach((doc) => {
      notes.push(doc.data() as Note);
    });
    console.log('  - Notes fetched:', notes.length);

    // Fetch tasks
    const tasksSnapshot = await getDocs(collection(firestore, getCollectionPath('tasks')));
    const tasks: Task[] = [];
    tasksSnapshot.forEach((doc) => {
      tasks.push(doc.data() as Task);
    });
    console.log('  - Tasks fetched:', tasks.length);

    // Fetch pages
    const pagesSnapshot = await getDocs(collection(firestore, getCollectionPath('pages')));
    const pages: Page[] = [];
    pagesSnapshot.forEach((doc) => {
      pages.push(doc.data() as Page);
    });
    console.log('  - Pages fetched:', pages.length);

    // Fetch kanban columns
    const columnsSnapshot = await getDocs(collection(firestore, getCollectionPath('kanbanColumns')));
    const kanbanColumns: KanbanColumn[] = [];
    columnsSnapshot.forEach((doc) => {
      kanbanColumns.push(doc.data() as KanbanColumn);
    });
    console.log('  - Kanban columns fetched:', kanbanColumns.length);

    return {
      success: true,
      data: { notes, tasks, pages, kanbanColumns }
    };
  } catch (error: any) {
    console.error('Error fetching from Firebase:', error);
    return { success: false, error: error.message || 'Fetch failed' };
  }
};

// Delete item from Firebase
export const deleteFromFirebase = async (
  collectionName: 'notes' | 'tasks' | 'pages' | 'kanbanColumns',
  itemId: string
): Promise<{ success: boolean; error?: string }> => {
  const firestore = getDb();
  
  if (!firestore) {
    return { success: false, error: 'Firebase not configured' };
  }

  try {
    await deleteDoc(doc(firestore, getCollectionPath(collectionName), itemId));
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting from Firebase:', error);
    return { success: false, error: error.message || 'Delete failed' };
  }
};

// Real-time sync listener
export const subscribeToChanges = (
  onNotesChange: (notes: Note[]) => void,
  onTasksChange: (tasks: Task[]) => void,
  onPagesChange: (pages: Page[]) => void,
  onKanbanChange: (columns: KanbanColumn[]) => void
): Unsubscribe | null => {
  const firestore = getDb();
  
  if (!firestore) {
    return null;
  }

  console.log('🔄 Setting up real-time listeners for user:', getUserId());

  const unsubscribes: Unsubscribe[] = [];

  // Subscribe to notes
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('notes')), (snapshot) => {
      const notes: Note[] = [];
      snapshot.forEach((doc) => notes.push(doc.data() as Note));
      console.log('📝 Real-time notes update:', notes.length);
      onNotesChange(notes);
    }, (error) => {
      console.error('Notes listener error:', error);
    })
  );

  // Subscribe to tasks
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('tasks')), (snapshot) => {
      const tasks: Task[] = [];
      snapshot.forEach((doc) => tasks.push(doc.data() as Task));
      console.log('✅ Real-time tasks update:', tasks.length);
      onTasksChange(tasks);
    }, (error) => {
      console.error('Tasks listener error:', error);
    })
  );

  // Subscribe to pages
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('pages')), (snapshot) => {
      const pages: Page[] = [];
      snapshot.forEach((doc) => pages.push(doc.data() as Page));
      console.log('📁 Real-time pages update:', pages.length);
      onPagesChange(pages);
    }, (error) => {
      console.error('Pages listener error:', error);
    })
  );

  // Subscribe to kanban columns
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('kanbanColumns')), (snapshot) => {
      const columns: KanbanColumn[] = [];
      snapshot.forEach((doc) => columns.push(doc.data() as KanbanColumn));
      console.log('📊 Real-time kanban update:', columns.length);
      onKanbanChange(columns);
    }, (error) => {
      console.error('Kanban listener error:', error);
    })
  );

  // Return a function to unsubscribe all
  return () => {
    console.log('🔌 Unsubscribing from real-time listeners');
    unsubscribes.forEach((unsub) => unsub());
  };
};

// Get last sync time
export const getLastSyncTime = (): Date | null => {
  const lastSync = localStorage.getItem('noteflow_last_sync');
  return lastSync ? new Date(lastSync) : null;
};

// Check if online
export const checkOnlineStatus = (): boolean => {
  return navigator.onLine;
};
