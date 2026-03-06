import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleLogout = () => {
    logout();
    addToast('Logged out successfully');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        ✦ TaskManager
      </Link>
      <div className="navbar-nav">
        {user ? (
          <>
            <Link to="/dashboard" className={`nav-link ${pathname === '/dashboard' ? 'active' : ''}`}>
              Dashboard
            </Link>
            {isAdmin && (
              <Link to="/admin" className={`nav-link ${pathname === '/admin' ? 'active' : ''}`}>
                Admin
              </Link>
            )}
            <div className="nav-user">
              <span>{user.username}</span>
              <span className={`badge ${isAdmin ? 'admin' : ''}`}>{user.role}</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className={`nav-link ${pathname === '/login' ? 'active' : ''}`}>Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
