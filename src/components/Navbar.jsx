import { Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';


export default function Navbar() {
  const { user, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const currentTab = searchParams.get('tab');

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="logo">
          {/* <div className="logo-icon">AI</div> */}
          <span>SmartStudy AI</span>
        </Link>
        <div className="nav-links">
          <Link
            to="/"
            className={location.pathname === '/' ? 'active' : ''}
          >
            Home
          </Link>
          {user && (
            <>
              <Link
                to="/dashboard"
                className={location.pathname === '/dashboard' && !currentTab ? 'active' : ''}
              >
                Dashboard
              </Link>
              <Link
                to="/tasks"
                className={currentTab === 'tasks' ? 'active' : ''}
              >
                Tasks
              </Link>
              <Link
                to="/progress"
                className={currentTab === 'progress' ? 'active' : ''}
              >
                Progress
              </Link>
            </>
          )}
        </div>
        <div className="nav-auth">
          {user ? (
            <button onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-login">
                Login
              </Link>
              <Link to="/register" className="btn btn-register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}