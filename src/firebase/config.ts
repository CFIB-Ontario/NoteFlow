// Firebase Configuration
// Replace these values with your own Firebase project credentials
// You can find these in your Firebase Console > Project Settings > General > Your apps

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
};

export default firebaseConfig;

/*
===========================================
SETUP INSTRUCTIONS FOR FIREBASE
===========================================

1. Go to https://console.firebase.google.com/
2. Click "Create a project" or select an existing project
3. Give your project a name (e.g., "noteflow-app")
4. Enable Google Analytics (optional)
5. Click "Create Project"

6. In the Firebase Console, click the gear icon (⚙️) next to "Project Overview"
7. Select "Project settings"
8. Scroll down to "Your apps" section
9. Click the web icon (</>)  to add a web app
10. Register your app with a nickname (e.g., "NoteFlow Web")
11. Copy the firebaseConfig object values

12. Create a .env file in your project root with these values:

VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id

13. Set up Firestore Database:
    - In Firebase Console, go to "Build" > "Firestore Database"
    - Click "Create database"
    - Choose "Start in test mode" for development
    - Select a location close to your users
    - Click "Enable"

14. For Vercel deployment, add these environment variables in your Vercel project settings:
    - Go to your Vercel dashboard
    - Select your project
    - Go to Settings > Environment Variables
    - Add each VITE_FIREBASE_* variable with its value

===========================================
*/
