import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        </div>
        <span className="logo-text">TRIP.ZN</span>
        <span className="badge-root">ROOT</span>
      </div>

      <div className="nav-group">
        <NavLink to="/admin/dashboard" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <span>🏠</span> Vibe Check (Home)
        </NavLink>
      </div>

      <div className="nav-group">
        <p className="nav-label">Core System</p>
        <NavLink to="/admin/squad" className="nav-item">
          👥 Admin Squad
        </NavLink>
        <div className="nav-item">⚡ Surge & Pricing</div>
      </div>

      <div className="nav-group">
        <p className="nav-label">Operations</p>
        <NavLink to="/admin/bookings" className="nav-item">
          🎫 All Bookings
        </NavLink>
        <NavLink to="/admin/fleets" className="nav-item">
          ✈️ Fleet & Routes
        </NavLink>
        <div className="nav-item">🔄 Refunds & Drama</div>
      </div>

      <div className="nav-group">
        <p className="nav-label">Management</p>
        <NavLink to="/admin/trash" className="nav-item">
          🗑️ Trash
        </NavLink>
      </div>

      <div className="nav-group">
        <div className="nav-item" onClick={handleLogout} style={{ cursor: 'pointer' }}>
          🚪 Logout
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;