import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const CarrierSidebar = () => {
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
        <span className="badge-root">CARRIER</span>
      </div>

      <div className="nav-group">
        <NavLink to="/carrier/dashboard" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <span>🏠</span> Dashboard
        </NavLink>
      </div>

      <div className="nav-group">
        <p className="nav-label">Fleet Management</p>
        <NavLink to="/carrier/vehicles" className="nav-item">
          🚐 Vehicles
        </NavLink>
        <NavLink to="/carrier/routes" className="nav-item">
          🛤️ Routes
        </NavLink>
        <NavLink to="/carrier/trips" className="nav-item">
          📅 Trips
        </NavLink>
      </div>

      <div className="nav-group">
        <p className="nav-label">Operations</p>
        <NavLink to="/carrier/bookings" className="nav-item">
          🎫 Bookings
        </NavLink>
        <NavLink to="/carrier/pricing" className="nav-item">
          💰 Pricing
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

export default CarrierSidebar;