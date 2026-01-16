import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { logout } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const currentTab = searchParams.get('tab');

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/dashboard" className="logo">
          <div className="logo-icon">AI</div>
          <span>SmartStudy AI</span>
        </Link>
        <div className="nav-links">
          <Link
            to="/dashboard"
            className={!currentTab ? 'active' : ''}
          >
            Study Hub
          </Link>
          <Link
            to="/dashboard?tab=tasks"
            className={currentTab === 'tasks' ? 'active' : ''}
          >
            Tasks
          </Link>
          <Link
            to="/dashboard?tab=progress"
            className={currentTab === 'progress' ? 'active' : ''}
          >
            Progress
          </Link>
        </div>
        <button onClick={handleLogout} className="btn btn-logout">
          Logout
        </button>
      </div>
    </nav>
  );
}
