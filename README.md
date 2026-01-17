# SmartStudy AI

A complete end-to-end web application for AI-powered study assistance, built with React, Vite, and Firebase.

## Features

- **Authentication**: Email/password signup and login with persistent sessions
- **Study Hub**: PDF upload, AI Quiz generator, and AI Summarizer (mock features)
- **Task Manager**: Create, edit, delete, and track tasks with difficulty levels
- **Progress Tracker**: Visual progress indicators, completion statistics, and performance insights

## Tech Stack

- React 18
- Vite
- React Router DOM
- Firebase v9+ Modular SDK
- Firebase Authentication
- Cloud Firestore
- Plain CSS (Glassmorphism design)

## Project Structure

```
src/
├── main.jsxe
├── App.jsx
├── firebase.js
├── context/
│   └── AuthContext.jsx
├── routes/
│   └── PrivateRoute.jsx
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   └── Dashboard.jsx
├── components/
│   ├── Navbar.jsx
│   ├── StudyHub.jsx
│   ├── PdfUpload.jsx
│   ├── AiQuiz.jsx
│   ├── AiSummary.jsx
│   ├── TaskForm.jsx
│   ├── TaskList.jsx
│   └── ProgressTracker.jsx
└── styles/
    └── main.css
```

## Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `smartstudy-ai` (or your preferred name)
4. Follow the setup wizard (disable Google Analytics if not needed)

### 2. Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click **Get Started**
3. Click on **Sign-in method** tab
4. Enable **Email/Password** provider
5. Click **Save**

### 3. Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click **Create database**
3. Select **Start in test mode** (we'll add security rules next)
4. Choose your preferred location
5. Click **Enable**

### 4. Set Firestore Security Rules

1. In Firestore Database, go to **Rules** tab
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Tasks collection - users can only access their own tasks
    match /tasks/{taskId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
  }
}
```

3. Click **Publish**

### 5. Get Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to **Your apps** section
3. Click the **Web** icon (`</>`)
4. Register your app with a nickname (e.g., "SmartStudy Web")
5. Copy the Firebase configuration object

### 6. Set Environment Variables

1. Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

2. Replace the placeholder values with your actual Firebase config values

**Note**: The `.env.example` file is provided as a template. Never commit your `.env` file to version control.

## Installation & Running

### Prerequisites

- Node.js 16+ and npm installed

### Steps

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   - Copy `.env.example` to `.env`
   - Fill in your Firebase configuration values

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   - The app will be available at `http://localhost:5173` (or the port shown in terminal)

### Build for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Study Hub**: Upload PDFs (mock), start AI quizzes, and generate summaries
3. **Tasks**: Add tasks with title, difficulty, and due date. Edit, complete, or delete tasks
4. **Progress**: View completion percentage, statistics, and performance insights

## Firestore Data Structure

### Tasks Collection

```javascript
{
  uid: string,           // User ID
  title: string,         // Task title
  difficulty: string,    // "Easy" | "Medium" | "Hard"
  dueDate: string,       // ISO date string
  completed: boolean,    // Completion status
  createdAt: string      // ISO timestamp
}
```

## Security Notes

- Firestore security rules ensure users can only access their own tasks
- Authentication is required for all protected routes
- Environment variables are used for Firebase configuration (never commit `.env`)

## Development Notes

- **Mock AI Features**: The AI Quiz and AI Summarizer are mock implementations for UI demonstration
- **PDF Upload**: Currently only stores the filename in state (no actual file processing)
- **Real-time Updates**: Task list and progress tracker update in real-time using Firestore listeners

## License

This project is created for educational/demonstration purposes.
