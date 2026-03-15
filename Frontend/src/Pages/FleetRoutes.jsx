import React, { useState } from 'react';
import StatCard from '../Components/Admin/StatCard';
import FleetTable from '../Components/Admin/FleetTable';

const FleetRoutes = () => {
  const [filter, setFilter] = useState('All');

  return (
    <>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">Fleet & Routes ✈️</h1>
          <p style={{ color: '#64748B', marginTop: '8px' }}>
            Manage aircraft, routes, and flight schedules.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-adjust">
             <span style={{marginRight: '8px'}}>📊</span> Export Report
          </button>
          <button className="btn-new-admin">
            + Add New Route
          </button>
        </div>
      </header>

      {/* Stats Row */}
      <div className="stats-grid">
        <StatCard title="Total Aircraft" value="24" trend="+2 this quarter" />
        <StatCard title="Active Routes" value="156" trend="+12 new routes" />
        <StatCard title="Fleet Utilization" value="87%" subtext="Above target" />
        <StatCard title="Maintenance Alerts" value="3" trend="Pending" isNegative />
      </div>

      {/* Main Content Card */}
      <div className="card-container" style={{ marginTop: '32px' }}>
        <div className="table-header" style={{ marginBottom: '24px' }}>
          <h3 className="table-title">🛩️ Fleet Overview</h3>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="text" 
              placeholder="Search aircraft or route..." 
              className="search-input" 
              style={{ width: '250px' }}
            />
            <select className="btn-adjust">
              <option>All Aircraft</option>
              <option>Active Only</option>
              <option>Maintenance</option>
            </select>
            <button className="btn-adjust">Filter Status</button>
          </div>
        </div>

        <FleetTable />
      </div>
    </>
  );
};

export default FleetRoutes;