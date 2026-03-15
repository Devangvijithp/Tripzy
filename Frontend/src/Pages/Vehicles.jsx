import React, { useState, useEffect } from 'react';
import AddVehicleModal from '../Components/Carrier/AddVehicleModal';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const fetchVehiclesAndRevenue = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const email = user?.email;
        if (!email) {
          setVehicles([]);
          setLoading(false);
          return;
        }

        // fetch operator planes
        const vRes = await fetch(`http://localhost:5000/api/planes/operator/${encodeURIComponent(email)}`);
        const vData = await vRes.json();
        console.log('API /api/planes/operator response:', vData);
        // Only include active vehicles in the UI for now; maintenance features are coming soon
        const operatorVehicles = (Array.isArray(vData) ? vData : []).filter(v => (v.status || 'Active') === 'Active');

        // fetch aggregated revenue per vehicle and map
        const revRes = await fetch(`http://localhost:5000/api/bookings/operator/${encodeURIComponent(email)}/vehicle-revenue`);
        const revBody = await revRes.json();
        console.log('API /api/bookings/operator/.../vehicle-revenue response:', revBody);
        const revMap = {};
        if (revBody && revBody.success && Array.isArray(revBody.data)) {
          revBody.data.forEach(r => { revMap[r.vehicleId] = r; });
        }

        const merged = operatorVehicles.map(v => ({
          ...v,
          revenue: (revMap[v.vehicleId] && revMap[v.vehicleId].revenue) || 0,
          bookings: (revMap[v.vehicleId] && revMap[v.vehicleId].bookings) || 0
        }));

        setVehicles(merged);
      } catch (err) {
        console.error('Error fetching planes or revenue', err);
        setVehicles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVehiclesAndRevenue();
  }, [refresh]);

  return (
    <>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">✈️ Planes</h1>
          <p style={{ color: '#64748B', marginTop: '8px' }}>
            Manage your fleet of planes.
          </p>
        </div>
        <button className="btn-new-admin" onClick={() => setShowAdd(true)}>
          + Add New Plane
        </button>
        {showAdd && (
          <AddVehicleModal
            onClose={() => setShowAdd(false)}
            setRefresh={setRefresh}
          />
        )}
      </header>

      {/* Stats Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '800', textTransform: 'uppercase' }}>Total Planes</div>
          <div className="stat-val">{vehicles.length}</div>
          <div style={{ fontSize: '11px', color: '#10B981' }}>Active: {vehicles.filter(v => v.status === 'Active').length}</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '800', textTransform: 'uppercase' }}>Under Maintenance</div>
          <div className="stat-val">Coming soon</div>
          <div style={{ fontSize: '11px', color: '#F59E0B' }}>Scheduled</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '800', textTransform: 'uppercase' }}>Average Capacity</div>
          <div className="stat-val">{vehicles.length ? Math.round(vehicles.reduce((s,v)=>s+(v.capacity||0),0)/vehicles.length) : 0}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>Passengers</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '800', textTransform: 'uppercase' }}>Next Service Due</div>
          <div className="stat-val">Coming soon</div>
          <div style={{ fontSize: '11px', color: '#EF4444' }}>Planes</div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="card-container" style={{ marginTop: '32px' }}>
        <div className="table-header" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ flex: '0 0 auto' }}>
            <h3 className="table-title" style={{ margin: 0 }}>✈️ Fleet Overview</h3>
          </div>

          <div style={{ flex: '1 1 520px', display: 'flex', justifyContent: 'center' }}>
            <input
              type="text"
              placeholder="Search planes..."
              className="search-input"
              style={{ width: '520px', padding: '12px 18px', borderRadius: 12 }}
            />
          </div>

          <div style={{ flex: '0 0 auto', display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{ cursor: 'pointer' }}>All Types ▾</div>
            <div style={{ cursor: 'pointer' }}>Filter Status</div>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
              <tr style={{ textAlign: 'left', color: '#94A3B8', fontSize: '11px', fontWeight: '800', borderBottom: '1px solid #F1F5F9' }}>
                  <th style={{ paddingBottom: '15px' }}>PLANE ID</th>
                  <th style={{ paddingBottom: '15px' }}>TYPE & MODEL</th>
                  <th style={{ paddingBottom: '15px' }}>CAPACITY</th>
                  <th style={{ paddingBottom: '15px', textAlign: 'right' }}>ACTIONS</th>
                </tr>
          </thead>
          <tbody>
                {loading ? (
                  <tr><td colSpan="4">Loading planes...</td></tr>
                ) : vehicles.length === 0 ? (
                  <tr><td colSpan="4">No planes found</td></tr>
                ) : (
                  vehicles.map((vehicle) => (
                    <tr key={vehicle.vehicleId || vehicle._id} style={{ borderBottom: '1px solid #F8FAFC' }}>
                      <td style={{ padding: '20px 0' }}>
                        <div style={{ fontWeight: '800', fontSize: '13px' }}>{vehicle.vehicleId || vehicle.id}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: '800', fontSize: '13px' }}>{vehicle.type}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{vehicle.model}</div>
                      </td>
                      <td style={{ fontWeight: '800', fontSize: '13px' }}>{vehicle.capacity} seats</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', alignItems: 'center' }}>
                          <div style={{ fontWeight: 800, marginRight: 12 }}>${(vehicle.revenue || 0).toLocaleString()}</div>
                          <button className="icon-btn">👁️</button>
                          <button className="icon-btn">✎</button>
                          <button className="icon-btn delete">🚫</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Vehicles;