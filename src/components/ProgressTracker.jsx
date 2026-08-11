import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

export default function ProgressTracker() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);

  const loadLocalTasks = () => {
    if (!user) return [];
    try {
      const localKey = `smartstudy_tasks_${user.uid}`;
      return JSON.parse(localStorage.getItem(localKey) || '[]');
    } catch (e) {
      return [];
    }
  };

  useEffect(() => {
    if (!user) return;

    const handleLocalUpdate = () => {
      const localTasks = loadLocalTasks();
      setTasks(localTasks);
    };

    window.addEventListener('smartstudy_tasks_updated', handleLocalUpdate);

    let unsubscribe = () => {};

    try {
      const q = query(collection(db, 'tasks'), where('uid', '==', user.uid));
      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const remoteTasks = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
          }));
          const localTasks = loadLocalTasks();
          const remoteIds = new Set(remoteTasks.map((t) => t.id));
          const filteredLocal = localTasks.filter((t) => !remoteIds.has(t.id));
          setTasks([...remoteTasks, ...filteredLocal]);
        },
        (error) => {
          console.warn('Firestore ProgressTracker snapshot error:', error);
          handleLocalUpdate();
        }
      );
    } catch (err) {
      console.warn('Firestore ProgressTracker query error:', err);
      handleLocalUpdate();
    }

    return () => {
      unsubscribe();
      window.removeEventListener('smartstudy_tasks_updated', handleLocalUpdate);
    };
  }, [user]);

  const completedTasks = tasks.filter((task) => task.completed);
  const pendingTasks = tasks.filter((task) => !task.completed);
  const overdueTasks = tasks.filter((task) => {
    if (task.completed) return false;
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  });

  const completionPercentage = tasks.length > 0
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0;

  const easyTasks = tasks.filter((task) => task.difficulty === 'Easy');
  const mediumTasks = tasks.filter((task) => task.difficulty === 'Medium');
  const hardTasks = tasks.filter((task) => task.difficulty === 'Hard');

  const completedEasy = easyTasks.filter((task) => task.completed).length;
  const completedMedium = mediumTasks.filter((task) => task.completed).length;
  const completedHard = hardTasks.filter((task) => task.completed).length;

  const getPerformanceMessage = () => {
    if (tasks.length === 0) {
      return 'Start adding tasks to track your progress!';
    }

    const easyRate = easyTasks.length > 0 ? completedEasy / easyTasks.length : 0;
    const mediumRate = mediumTasks.length > 0 ? completedMedium / mediumTasks.length : 0;
    const hardRate = hardTasks.length > 0 ? completedHard / hardTasks.length : 0;

    if (mediumRate > 0.7 && hardRate < 0.5) {
      return "You're excelling in Medium tasks but need improvement in Hard tasks. Try breaking them down into smaller steps.";
    } else if (easyRate > 0.8 && (mediumRate < 0.6 || hardRate < 0.4)) {
      return 'You excelled in Easy tasks but need improvement in harder tasks. Focus more on Medium and Hard level challenges.';
    } else if (hardRate > 0.6) {
      return "Great job! You're handling Hard tasks well. Keep up the excellent work!";
    } else if (completionPercentage > 80) {
      return "Outstanding progress! You're completing most of your tasks. Keep it up!";
    } else {
      return 'Keep pushing forward! You have the potential to achieve great things.';
    }
  };

  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (completionPercentage / 100) * circumference;

  return (
    <div className="progress-tracker-section">
      <div className="progress-overview-card">
        <h3>Progress Overview</h3>
        <div className="progress-circle-container">
          <svg className="progress-circle" width="120" height="120">
            <circle
              cx="60"
              cy="60"
              r="45"
              fill="none"
              stroke="rgba(0, 0, 0, 0.06)"
              strokeWidth="8"
            />
            <circle
              cx="60"
              cy="60"
              r="45"
              fill="none"
              stroke="#81C995"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="progress-text">
            <span className="progress-percentage">{completionPercentage}%</span>
            <span className="progress-label">Completed</span>
          </div>
        </div>
        <div className="progress-stats">
          <div className="stat-item completed-stat">
            <span className="stat-dot green"></span>
            <span>Completed: {completedTasks.length}</span>
          </div>
          <div className="stat-item pending-stat">
            <span className="stat-dot orange"></span>
            <span>Pending: {pendingTasks.length}</span>
          </div>
          <div className="stat-item overdue-stat">
            <span className="stat-dot red"></span>
            <span>Overdue: {overdueTasks.length}</span>
          </div>
        </div>
      </div>

      <div className="performance-insights-card">
        <h3>Performance Insights</h3>
        <div className="difficulty-breakdown">
          <div className="difficulty-item">
            <span className="difficulty-dot easy"></span>
            <span>Easy: {completedEasy}/{easyTasks.length}</span>
          </div>
          <div className="difficulty-item">
            <span className="difficulty-dot medium"></span>
            <span>Medium: {completedMedium}/{mediumTasks.length}</span>
          </div>
          <div className="difficulty-item">
            <span className="difficulty-dot hard"></span>
            <span>Hard: {completedHard}/{hardTasks.length}</span>
          </div>
        </div>
        <div className="performance-message">
          <p>{getPerformanceMessage()}</p>
        </div>
      </div>
    </div>
  );
}
