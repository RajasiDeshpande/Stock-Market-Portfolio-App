import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { TrendingUp, LogOut, Bookmark, LayoutDashboard, Sun, Moon } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar glass-panel">
      <div className="navbar-container container">
        <Link to="/" className="navbar-logo">
          <TrendingUp className="icon" />
          <span>StockFolio</span>
        </Link>
        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link"><LayoutDashboard size={18} /> Dashboard</Link>
              <Link to="/watchlist" className="nav-link"><Bookmark size={18} /> Watchlist</Link>
              <div className="user-info">
                <button onClick={toggleTheme} className="btn-icon" title="Toggle Theme">
                  {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <span className="user-name">{user.name}</span>
                <button onClick={handleLogout} className="btn-icon" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
