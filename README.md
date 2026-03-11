# NoteFlow - Notes & Tasks App

![NoteFlow](public/icon-192.svg)

A comprehensive notes and tasks application combining the best features of Google Keep, Google Tasks, and Notion. Built with React, TypeScript, Tailwind CSS, and Firebase.

## ✨ Features

### 📝 Notes (like Google Keep)
- Create, edit, and delete notes
- Color-coded notes (10+ colors)
- Pin important notes
- Rich text content
- Favorites and archive

### ✅ Tasks (like Google Tasks)
- Create, edit, and delete tasks
- Subtasks support
- Priority levels (Low, Medium, High, Urgent)
- Due dates with smart options
- Recurring tasks
- Mark as complete

### 📁 Pages (like Notion)
- Create custom workspaces
- Custom icons (20+ emoji options)
- Custom colors
- Organize notes and tasks by page

### 🔗 Linking System
- Link notes to other notes
- Link notes to tasks
- Link tasks to notes
- Visual link indicators

### 🔍 Powerful Search
- Fuzzy search across all content
- Search notes, tasks, and pages
- Keyboard shortcut (⌘K / Ctrl+K)

### 📊 Views
- **Today** - Daily overview of work and personal items
- **Kanban Board** - Drag-and-drop task management
- **Calendar** - Week and Month views
- **Compact List** - Google Tasks-style minimal view

### 💼 Work/Personal Categories
- Separate work and personal items
- Filter by category
- Quick toggle between categories

### ⌨️ Keyboard Shortcuts
- `Ctrl/Cmd + Z` - Undo
- `Ctrl/Cmd + Y` - Redo
- `Ctrl/Cmd + K` - Search
- `Ctrl/Cmd + N` - New Note
- `Ctrl/Cmd + T` - New Task
- `Ctrl/Cmd + D` - Toggle Dark Mode
- `?` - Show all shortcuts

### ☁️ Cloud Sync
- Real-time sync with Firebase
- Sync status indicator (🟢🟡🔴)
- Works across all devices
- Offline support

### 📱 PWA Support
- Install on mobile devices
- Works offline
- Native app-like experience

---

## 🚀 Deployment Guide

### Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **+** icon in the top right → **New repository**
3. Name it `noteflow` (or any name you prefer)
4. Set it to **Public** or **Private**
5. **DO NOT** initialize with README, .gitignore, or license
6. Click **Create repository**

### Step 2: Download and Upload Files

**Option A: Using GitHub Web Interface**
1. Download all the project files as a ZIP
2. Extract the ZIP file
3. In your new GitHub repository, click **uploading an existing file**
4. Drag and drop ALL the extracted files
5. Click **Commit changes**

**Option B: Using Git Command Line**
```bash
# Clone this project (or download and extract)
cd noteflow

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - NoteFlow app"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/noteflow.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Set Up Firebase (for Cloud Sync)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Create a project** (or Add project)
3. Enter project name: `noteflow` → Click **Continue**
4. Disable Google Analytics (optional) → Click **Create project**
5. Wait for project creation → Click **Continue**

#### Enable Firestore Database:
1. In Firebase Console, click **Build** → **Firestore Database**
2. Click **Create database**
3. Select **Start in test mode** → Click **Next**
4. Choose a location (pick one close to you) → Click **Enable**

#### Get Firebase Config:
1. Click the **gear icon** ⚙️ → **Project settings**
2. Scroll down to **Your apps** section
3. Click the **Web** icon `</>`
4. Enter app nickname: `NoteFlow` → Click **Register app**
5. Copy the `firebaseConfig` values (you'll need these):
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

### Step 4: Deploy to Vercel

1. Go to [Vercel](https://vercel.com) and sign in with GitHub
2. Click **Add New...** → **Project**
3. Find and select your `noteflow` repository
4. Click **Import**

#### Configure Environment Variables:
1. Expand **Environment Variables** section
2. Add each Firebase variable:

| Name | Value |
|------|-------|
| `VITE_FIREBASE_API_KEY` | Your apiKey |
| `VITE_FIREBASE_AUTH_DOMAIN` | Your authDomain |
| `VITE_FIREBASE_PROJECT_ID` | Your projectId |
| `VITE_FIREBASE_STORAGE_BUCKET` | Your storageBucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Your messagingSenderId |
| `VITE_FIREBASE_APP_ID` | Your appId |

3. Click **Deploy**
4. Wait for deployment (usually 1-2 minutes)
5. Click **Visit** to see your live app!

### Step 5: Install on Mobile Device

#### Android:
1. Open your Vercel URL in Chrome
2. Tap the **three dots** menu (⋮)
3. Tap **Add to Home screen** or **Install app**
4. Tap **Install**
5. NoteFlow icon will appear on your home screen!

#### iOS (iPhone/iPad):
1. Open your Vercel URL in Safari
2. Tap the **Share** button (square with arrow)
3. Scroll down and tap **Add to Home Screen**
4. Tap **Add**
5. NoteFlow icon will appear on your home screen!

---

## 🔧 Local Development

```bash
# Install dependencies
npm install

# Create .env file with your Firebase config
cp .env.example .env
# Edit .env with your Firebase values

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 📁 Project Structure

```
noteflow/
├── public/
│   ├── favicon.svg          # App favicon
│   ├── icon-192.svg          # PWA icon (small)
│   ├── icon-512.svg          # PWA icon (large)
│   ├── apple-touch-icon.svg  # iOS icon
│   └── manifest.json         # PWA manifest
├── src/
│   ├── components/           # React components
│   ├── context/              # App state (AppContext)
│   ├── firebase/             # Firebase configuration
│   ├── hooks/                # Custom React hooks
│   ├── types/                # TypeScript types
│   ├── App.tsx               # Main app component
│   └── main.tsx              # Entry point
├── index.html                # HTML template
├── .env.example              # Environment variables template
├── package.json              # Dependencies
└── README.md                 # This file
```

---

## 🔒 Firebase Security Rules (Production)

For production, update your Firestore rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write to noteflow collection
    match /noteflow/{docId} {
      allow read, write: if true; // For public access
      // Or for authenticated users only:
      // allow read, write: if request.auth != null;
    }
  }
}
```

---

## 🎨 Customization

### Change Theme Colors
Edit `tailwind.config.js` to customize colors.

### Add New Features
- Components are in `src/components/`
- State management is in `src/context/AppContext.tsx`
- Types are in `src/types/index.ts`

---

## 📝 License

MIT License - Feel free to use and modify!

---

## 🙏 Support

If you find this helpful, give it a ⭐ on GitHub!

---

Made with ❤️ using React, TypeScript, Tailwind CSS, and Firebase
