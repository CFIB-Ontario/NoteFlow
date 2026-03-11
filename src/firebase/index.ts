import { initializeApp, FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  Firestore,
  collection,
  doc,
  getDocs,
  deleteDoc,
  writeBatch,
  Timestamp,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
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

// User ID for multi-device sync (using a simple device ID or you can implement auth)
const getUserId = (): string => {
  let userId = localStorage.getItem('noteflow_user_id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('noteflow_user_id', userId);
  }
  return userId;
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

    // Clear existing data and add new data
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
      pageCount: pages.length
    }, { merge: true });

    await batch.commit();
    
    // Update last sync time
    localStorage.setItem('noteflow_last_sync', new Date().toISOString());
    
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
    // Fetch notes
    const notesSnapshot = await getDocs(collection(firestore, getCollectionPath('notes')));
    const notes: Note[] = [];
    notesSnapshot.forEach((doc) => {
      notes.push(doc.data() as Note);
    });

    // Fetch tasks
    const tasksSnapshot = await getDocs(collection(firestore, getCollectionPath('tasks')));
    const tasks: Task[] = [];
    tasksSnapshot.forEach((doc) => {
      tasks.push(doc.data() as Task);
    });

    // Fetch pages
    const pagesSnapshot = await getDocs(collection(firestore, getCollectionPath('pages')));
    const pages: Page[] = [];
    pagesSnapshot.forEach((doc) => {
      pages.push(doc.data() as Page);
    });

    // Fetch kanban columns
    const columnsSnapshot = await getDocs(collection(firestore, getCollectionPath('kanbanColumns')));
    const kanbanColumns: KanbanColumn[] = [];
    columnsSnapshot.forEach((doc) => {
      kanbanColumns.push(doc.data() as KanbanColumn);
    });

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

  const unsubscribes: Unsubscribe[] = [];

  // Subscribe to notes
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('notes')), (snapshot) => {
      const notes: Note[] = [];
      snapshot.forEach((doc) => notes.push(doc.data() as Note));
      onNotesChange(notes);
    })
  );

  // Subscribe to tasks
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('tasks')), (snapshot) => {
      const tasks: Task[] = [];
      snapshot.forEach((doc) => tasks.push(doc.data() as Task));
      onTasksChange(tasks);
    })
  );

  // Subscribe to pages
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('pages')), (snapshot) => {
      const pages: Page[] = [];
      snapshot.forEach((doc) => pages.push(doc.data() as Page));
      onPagesChange(pages);
    })
  );

  // Subscribe to kanban columns
  unsubscribes.push(
    onSnapshot(collection(firestore, getCollectionPath('kanbanColumns')), (snapshot) => {
      const columns: KanbanColumn[] = [];
      snapshot.forEach((doc) => columns.push(doc.data() as KanbanColumn));
      onKanbanChange(columns);
    })
  );

  // Return a function to unsubscribe all
  return () => {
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
