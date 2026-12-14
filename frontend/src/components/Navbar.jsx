import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

 const linkStyle = (path) => ({
  color: location.pathname === path ? '#fff' : 'rgba(255,255,255,0.75)',
  fontWeight: location.pathname === path ? 600 : 400,
  textDecoration: 'none',
  fontSize: '14.5px',
});

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--primary)', boxShadow: '0 2px 12px rgba(12,68,124,0.15)' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontFamily: "'Poppins', sans-serif", fontWeight: 600, fontSize: '18px', textDecoration: 'none' }}>
  <span style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#fff', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: 700 }}>H</span>
  Hirely
</Link>

        {/* Desktop links */}
        <div className="nav-desktop" style={{ display: 'flex', gap: '28px', alignItems: 'center' }}>
          <Link to="/jobs" style={linkStyle('/jobs')}>Browse Jobs</Link>
          {user ? (
            <>
              <Link to={user.role === 'employer' ? '/employer/dashboard' : '/candidate/dashboard'} style={linkStyle(user.role === 'employer' ? '/employer/dashboard' : '/candidate/dashboard')}>
                Dashboard
              </Link>
              {user.role === 'candidate' && (
  <Link to="/candidate/profile" onClick={() => setMenuOpen(false)} style={linkStyle('/candidate/profile')}>Profile</Link>
)}
              <button onClick={handleLogout} className="btn btn-outline-inverse btn-sm">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" style={linkStyle('/login')}>Log in</Link>
              <Link to="/register" className="btn btn-accent btn-sm">Post a Job</Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="nav-mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
        >
          {menuOpen ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="nav-mobile-menu" style={{ display: 'none', flexDirection: 'column', gap: '4px', padding: '12px 24px 20px', borderTop: '1px solid var(--border)' }}>
          <Link to="/jobs" onClick={() => setMenuOpen(false)} style={{ ...linkStyle('/jobs'), padding: '10px 0' }}>Browse Jobs</Link>
          {user ? (
            <>
              <Link to={user.role === 'employer' ? '/employer/dashboard' : '/candidate/dashboard'} onClick={() => setMenuOpen(false)} style={{ ...linkStyle('/dashboard'), padding: '10px 0' }}>
                Dashboard
              </Link>
              {user.role === 'candidate' && (
  <Link to="/candidate/profile" onClick={() => setMenuOpen(false)} style={linkStyle('/candidate/profile')}>Profile</Link>
)}
              <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ marginTop: '8px', width: '100%' }}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} style={{ ...linkStyle('/login'), padding: '10px 0' }}>Log in</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-accent btn-sm" style={{ marginTop: '8px', width: '100%' }}>Post a Job</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );

}

export default Navbar;