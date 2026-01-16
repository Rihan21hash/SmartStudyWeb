import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StudyHub from '../components/StudyHub';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import ProgressTracker from '../components/ProgressTracker';

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('study');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'tasks' || tab === 'progress') {
      setActiveTab(tab);
    } else {
      setActiveTab('study');
    }
  }, [searchParams]);

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        {activeTab === 'study' && (
          <div className="study-hub-section">
            <h2 className="section-title">Study Hub</h2>
            <StudyHub />
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="tasks-section">
            <h2 className="section-title">Task Manager</h2>
            <div className="tasks-layout">
              <TaskForm />
              <TaskList />
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="progress-section">
            <h2 className="section-title">Progress Tracker</h2>
            <ProgressTracker />
          </div>
        )}
      </div>
    </div>
  );
}
