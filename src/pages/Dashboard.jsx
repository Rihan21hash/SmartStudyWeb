import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const userDisplayName = user?.email?.split('@')[0] || 'Student';

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-welcome">
          <h1 className="dashboard-title">Welcome back, {userDisplayName}!</h1>
          <p className="dashboard-subtitle">
            Choose a tool to get started with your studies
          </p>
        </div>

        <div className="dashboard-cards">
          <div className="dashboard-card" onClick={() => navigate('/chat')}>
            <div className="dashboard-card-icon">💬</div>
            <h3>AI Assistant</h3>
            <p>
              Ask doubts, summarize notes, get explanations. Your AI tutor 
              is ready to help with any topic.
            </p>
            <button className="btn btn-primary">Open Assistant</button>
          </div>

          <div className="dashboard-card" onClick={() => navigate('/notes')}>
            <div className="dashboard-card-icon">📝</div>
            <h3>Notes</h3>
            <p>
              Create and manage study notes. Get AI-powered summaries to 
              help you study more efficiently.
            </p>
            <button className="btn btn-primary">Open Notes</button>
          </div>

          <div className="dashboard-card" onClick={() => navigate('/tasks')}>
            <div className="dashboard-card-icon">📅</div>
            <h3>Tasks / Study Planner</h3>
            <p>
              Plan daily or weekly study goals. Track your progress and 
              stay on top of deadlines.
            </p>
            <button className="btn btn-primary">Open Tasks</button>
          </div>

          <div className="dashboard-card" onClick={() => navigate('/quiz')}>
            <div className="dashboard-card-icon">📝</div>
            <h3>AI Quiz Generator</h3>
            <p>
              Generate custom quizzes from any topic or study material. 
              Test your knowledge with AI-generated questions.
            </p>
            <button className="btn btn-primary">Generate Quiz</button>
          </div>

          <div className="dashboard-card" onClick={() => navigate('/flashcards')}>
            <div className="dashboard-card-icon">🃏</div>
            <h3>AI Flashcards</h3>
            <p>
              Create interactive flashcards from your notes. Perfect for 
              quick revision and memorization.
            </p>
            <button className="btn btn-primary">Create Flashcards</button>
          </div>
        </div>
      </div>
    </div>
  );
}
