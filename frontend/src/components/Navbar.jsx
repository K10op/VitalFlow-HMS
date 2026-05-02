import '../App.css';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Logo from './Logo';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Offline Banner */}
      {!isOnline && (
        <div style={{
          background: '#F39C12', color: 'white',
          textAlign: 'center', padding: '8px',
          fontSize: '14px', fontWeight: '600'
        }}>
          ⚠️ You are offline. Some features may not work.
        </div>
      )}
      <nav className="navbar">
        <div className="navbar-brand">
          <Logo size="small" />
        </div>
        <div className="navbar-right">
          {/* Online/Offline dot */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: isOnline ? '#28A745' : '#E74C3C'
            }}></div>
            <span style={{ fontSize: '13px', color: '#7F8C8D', fontWeight: 500 }}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          {user && (
            <>
              <p>Welcome, <strong>{user.name}</strong></p>
              <span className="role-badge">{user.role.replace('_', ' ')}</span>
            </>
          )}
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>
    </>
  );
};

export default Navbar;