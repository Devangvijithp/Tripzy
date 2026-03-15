import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StatCard from '../Components/Admin/StatCard';
// ActivityTable removed per request
import AdminSquad from '../Components/Admin/AdminSquad';
import LiveDrama from '../Components/Admin/LiveDrama';
import "../Css/AdminDashboard.css";

const AdminDashboard = () => {
    const [showFlightModal, setShowFlightModal] = useState(false);
    const [newFlight, setNewFlight] = useState({
      airline: '',
      from: '',
      to: '',
      departure: '',
      vehicleId: '',
      revenue: '',
      operator: {
        name: '',
        email: '',
        password: '',
        role: 'operator',
        isDeleted: false
      }
    });
  const [stats, setStats] = useState([]);
  const [squad, setSquad] = useState([]);
  const [liveActivities, setLiveActivities] = useState([]);
  const [liveUpdatedAt, setLiveUpdatedAt] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '', role: 'admin', isDeleted: false });
  const [showTrashModal, setShowTrashModal] = useState(false);

  // Recent activity removed

  const [deletedUsers, setDeletedUsers] = useState([]);

  useEffect(() => {
    // Mocking the backend call you mentioned is ready
    const fetchData = async () => {
      // Fetch admin stats from backend
      try {
        const res = await axios.get('http://localhost:5000/api/admin/stats');
        const { totalBagSecured, totalBookings, systemHealth } = res.data;

        const formatCurrency = (num) => {
          return num.toLocaleString(undefined, { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
        };

        setStats([
          { id: 1, title: "Total Bag Secured", value: formatCurrency(totalBagSecured), trend: "", isNegative: false },
          { id: 2, title: "Active Bookings", value: totalBookings.toLocaleString(), trend: "", isNegative: false },
          { id: 3, title: "Refund Rate (Tears)", value: "Coming soon", trend: "", isNegative: false },
          { id: 4, title: "System Health", value: `${systemHealth}%`, subtext: systemHealth < 100 ? `${100 - systemHealth}% issues detected` : 'Vibing perfectly', isNegative: systemHealth < 50 }
        ]);
      } catch (err) {
        console.error('Failed to load admin stats, using fallback', err);
        setStats([
          { id: 1, title: "Total Bag Secured", value: "$1,240,000.00", trend: "", isNegative: false },
          { id: 2, title: "Active Bookings", value: "42,509", trend: "", isNegative: false },
          { id: 3, title: "Refund Rate (Tears)", value: "Coming soon", trend: "", isNegative: false },
          { id: 4, title: "System Health", value: "100%", subtext: "Vibing perfectly", isNegative: false }
        ]);
      }

      // Fetch admins
      try {
        const response = await axios.get('http://localhost:5000/api/admin/users');
        const admins = response.data.filter(user => ['admin', 'operator', 'support'].includes(user.role));
        setSquad(admins.map(admin => ({
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role.charAt(0).toUpperCase() + admin.role.slice(1)
        })));
      } catch (error) {
        console.error('Error fetching admins:', error);
        // Fallback to mock
        setSquad([
          { id: 1, name: "Zendaya C.", email: "zendaya@trip.zn", role: "Super Admin" },
          { id: 2, name: "Tom H.", email: "tom@trip.zn", role: "Support Lead" },
        ]);
      }
    };
    fetchData();

    // start polling for live stats & recent bookings
    let isMounted = true;
    const fetchLive = async () => {
      try {
        const [statsRes, bookingsRes, usersRes] = await Promise.all([
          axios.get('http://localhost:5000/api/admin/stats'),
          axios.get('http://localhost:5000/api/bookings?limit=8'),
          axios.get('http://localhost:5000/api/admin/users')
        ]);

        if (!isMounted) return;

        const { totalBagSecured, totalBookings, systemHealth } = statsRes.data;

        const formatCurrency = (num) => {
          return num.toLocaleString(undefined, { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
        };

        setStats([
          { id: 1, title: "Total Bag Secured", value: formatCurrency(totalBagSecured), trend: "", isNegative: false },
          { id: 2, title: "Active Bookings", value: totalBookings.toLocaleString(), trend: "", isNegative: false },
          { id: 3, title: "Refund Rate (Tears)", value: "Coming soon", trend: "", isNegative: false },
          { id: 4, title: "System Health", value: `${systemHealth}%`, subtext: systemHealth < 100 ? `${100 - systemHealth}% issues detected` : 'Vibing perfectly', isNegative: systemHealth < 50 }
        ]);

        // Merge server-sent bookings and recent users with any local activities (user/trip/route created)
        try {
          const incomingBookings = bookingsRes.data.bookings || [];
          const users = (usersRes && usersRes.data) || [];

          // Convert recent users into user_created activities (take latest 5 admins/operators/support)
          const recentUsers = (users.filter(u => ['admin','operator','support'].includes(u.role)).sort((a,b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now())).slice(0,5)).map(u => ({
            type: 'user_created',
            username: u.name || u.username || u.fullName,
            email: u.email,
            role: u.role,
            createdAt: u.createdAt || new Date().toISOString()
          }));

          const incoming = [...recentUsers, ...incomingBookings];

          // Use functional set to ensure we merge with the latest local state
          setLiveActivities(prev => {
            const localActivities = (prev || []).filter(a => a.type && ['user_created','trip_created','route_created'].includes(a.type));

            const localMatchesIncoming = (l, b) => {
              if (l.type === 'user_created') return (l.email && b.email && l.email === b.email) || (l.username && b.name && l.username === b.name);
              if (l.type === 'trip_created') {
                if (l.tripId && (b._id || b.id) && (l.tripId === b._id || l.tripId === b.id)) return true;
                if (l.from && l.to && b.from && b.to && l.from === b.from && l.to === b.to) {
                  const t1 = new Date(l.departureTime || l.createdAt).getTime();
                  const t2 = new Date(b.departure || b.createdAt).getTime();
                  return Math.abs(t1 - t2) < 60000; // within 1 minute
                }
                return false;
              }
              if (l.type === 'route_created') return (l.routeName && (l.routeName === b.name || l.routeName === b.routeName));
              return false;
            };

            const filteredIncoming = incoming.filter(b => !localActivities.some(l => localMatchesIncoming(l, b)));

            // Keep local activities permanently and merge with incoming items. Limit to 20.
            const merged = [...localActivities, ...filteredIncoming].slice(0, 20);
            // persist merged list for reloads
            try { localStorage.setItem('liveActivitiesPersist', JSON.stringify(merged)); } catch (e) { }
            return merged;
          });

          setLiveUpdatedAt(new Date().toISOString());
        } catch (e) {
          // fallback to replacing if merge fails
          setLiveActivities(bookingsRes.data.bookings || []);
          setLiveUpdatedAt(new Date().toISOString());
        }
      } catch (err) {
        // silent — existing fetchData fallback handles UI
      }
    };

    fetchLive();
    const interval = setInterval(fetchLive, 10000);
    return () => { isMounted = false; clearInterval(interval); };
  }, []);

  // Load persisted activities on mount and persist whenever liveActivities change
  useEffect(() => {
    try {
      const persisted = JSON.parse(localStorage.getItem('liveActivitiesPersist') || '[]');
      if (persisted && Array.isArray(persisted) && persisted.length > 0) {
        setLiveActivities(prev => {
          // merge without duplicating existing local entries
          const existingLocal = (prev || []).filter(a => a.type && ['user_created','trip_created','route_created'].includes(a.type));
          const deduped = persisted.filter(p => !existingLocal.some(e => (p.type === e.type && ((p.email && e.email && p.email === e.email) || (p.tripId && e.tripId && p.tripId === e.tripId)))));
          return [...existingLocal, ...deduped, ...(prev || []).filter(a => !a.type)];
        });
      }
    } catch (e) { /* ignore */ }
  }, []);

  useEffect(() => {
    try { localStorage.setItem('liveActivitiesPersist', JSON.stringify(liveActivities || [])); } catch (e) { }
  }, [liveActivities]);

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/admin/users', newAdmin);
      alert('User added successfully');
      setShowModal(false);
      setNewAdmin({ name: '', email: '', password: '', role: 'admin' });
      // Refresh squad
      const res = await axios.get('http://localhost:5000/api/admin/users');
      const admins = res.data.filter(user => ['admin', 'operator', 'support'].includes(user.role));
      setSquad(admins.map(admin => ({
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role.charAt(0).toUpperCase() + admin.role.slice(1)
      })));
      // Add a live activity so LiveDrama shows the new user immediately
      try {
        const activity = {
          type: 'user_created',
          username: response.data?.name || newAdmin.name,
          email: response.data?.email || newAdmin.email,
          role: response.data?.role || newAdmin.role || 'admin',
          createdAt: new Date().toISOString()
        };
        setLiveActivities(prev => [activity, ...(prev || []).slice(0, 7)]);
        setLiveUpdatedAt(new Date().toISOString());
      } catch (e) { /* ignore live update errors */ }
    } catch (error) {
      alert('Error adding admin: ' + error.response?.data?.message || error.message);
    }
  };

  const handleOpenTrash = () => {
    setShowTrashModal(true);
  };

  const handleCloseTrash = () => {
    setShowTrashModal(false);
  };

  const handleRestore = async (userId) => {
    try {
      const response = await axios.post(`http://localhost:5000/api/admin/users/${userId}/restore`);
      alert('User restored successfully');
      setShowTrashModal(false);
      // Refresh squad
      const res = await axios.get('http://localhost:5000/api/admin/users');
      const admins = res.data.filter(user => ['admin', 'operator', 'support'].includes(user.role));
      setSquad(admins.map(admin => ({
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role.charAt(0).toUpperCase() + admin.role.slice(1)
      })));
    } catch (error) {
      alert('Error restoring user: ' + error.response?.data?.message || error.message);
    }
  };

  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '900', margin: '0 0 8px 0' }}>Welcome back, Boss. 💅</h1>
          <p style={{ color: '#64748B', margin: 0 }}>Here's what's happening with TRIP.ZN today.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="btn-secondary">Adjust Pricing</button>
          <button className="btn-primary" onClick={() => setShowModal(true)}>+ New User</button>
            <button className="btn-primary" onClick={() => setShowFlightModal(true)}>+ Add Operator Flight</button>
        </div>
      </header>

      <section style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '24px', 
        marginBottom: '40px' 
      }}>
        {stats.map(stat => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
        <LiveDrama stats={stats} activities={liveActivities} updatedAt={liveUpdatedAt} />
        <AdminSquad members={squad} />
      </section>

      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            width: '400px'
          }}>
            <h3>Add New User</h3>
            <form onSubmit={handleAddAdmin}>
              <div style={{ marginBottom: '10px' }}>
                <label>Name:</label>
                <input
                  type="text"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  required
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label>Email:</label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  required
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label>Password:</label>
                <input
                  type="password"
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                  required
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label>Role:</label>
                <select
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="operator">Operator</option>
                  <option value="support">Support</option>
                </select>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label>Is Deleted:</label>
                <select
                  value={newAdmin.isDeleted}
                  onChange={(e) => setNewAdmin({ ...newAdmin, isDeleted: e.target.value === 'true' })}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                >
                  <option value={false}>False</option>
                  <option value={true}>True</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px' }}>Cancel</button>
                <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>Add Admin</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trash Modal for deleted users */}
      {showTrashModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            width: '600px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h3>🗑️ Deleted Members</h3>
            <table className="admin-squad-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94A3B8', fontSize: '11px', fontWeight: '800', letterSpacing: '0.5px', borderBottom: '1px solid #F1F5F9' }}>
                  <th style={{ padding: '0 0 20px 0' }}>MEMBER DETAILS</th>
                  <th style={{ padding: '0 0 20px 0' }}>ROLE ACCESS</th>
                  <th style={{ padding: '0 0 20px 0' }}>CURRENT STATUS</th>
                  <th style={{ padding: '0 0 20px 0' }}>LAST ACTIVE</th>
                  <th style={{ padding: '0 0 20px 0', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {deletedUsers.length > 0 ? deletedUsers.map((user) => (
                  <tr key={user._id} style={{ borderBottom: '1px solid #F8FAFC' }}>
                    <td style={{ padding: '20px 0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#E2E8F0' }}></div>
                        <div>
                          <div style={{ fontWeight: '800', fontSize: '14px' }}>{user.name}</div>
                          <div style={{ fontSize: '12px', color: '#94A3B8' }}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '10px', fontWeight: '900', padding: '6px 12px', borderRadius: '8px', backgroundColor: '#F1F5F9', color: '#64748B' }}>
                        {user.role.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', fontWeight: '800', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#DC2626' }}></span>
                        DELETED
                      </span>
                    </td>
                    <td style={{ fontSize: '13px', color: '#64748B' }}>N/A</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="icon-btn" onClick={() => handleRestore(user._id)} title="Restore">🔄</button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#94A3B8' }}>
                      No deleted members.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button onClick={handleCloseTrash} style={{ padding: '10px 20px' }}>Close</button>
            </div>
          </div>
        </div>
      )}
        {showFlightModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '8px',
              width: '400px',
              maxHeight: '80vh',
              overflowY: 'auto'
            }}>
              <h3>Add Operator Flight</h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await axios.post('http://localhost:5000/flights/add', newFlight);
                  alert('Flight added successfully');
                  setShowFlightModal(false);
                  // push a live activity so LiveDrama shows the new trip
                  try {
                    const activity = {
                      type: 'trip_created',
                      tripId: res.data?._id || `trip-${Date.now()}`,
                      routeName: newFlight.airline || newFlight.routeName,
                      from: newFlight.from,
                      to: newFlight.to,
                      departureTime: newFlight.departure,
                      operatorName: newFlight.operator?.name || newFlight.operatorName,
                      price: newFlight.revenue,
                      seats: newFlight.seats || null,
                      createdAt: new Date().toISOString()
                    };
                    setLiveActivities(prev => [activity, ...(prev || []).slice(0, 7)]);
                    setLiveUpdatedAt(new Date().toISOString());
                  } catch (e) { /* ignore live update errors */ }

                  setNewFlight({
                    airline: '',
                    from: '',
                    to: '',
                    departure: '',
                    vehicleId: '',
                    revenue: '',
                    operator: {
                      name: '',
                      email: '',
                      password: '',
                      role: 'operator',
                      isDeleted: false
                    }
                  });
                } catch (error) {
                  alert('Error adding flight');
                }
              }}>
                <div style={{ marginBottom: '10px' }}>
                  <label>Airline:</label>
                  <input type="text" value={newFlight.airline} onChange={e => setNewFlight({ ...newFlight, airline: e.target.value })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>From:</label>
                  <input type="text" value={newFlight.from} onChange={e => setNewFlight({ ...newFlight, from: e.target.value })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>To:</label>
                  <input type="text" value={newFlight.to} onChange={e => setNewFlight({ ...newFlight, to: e.target.value })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Departure:</label>
                  <input type="datetime-local" value={newFlight.departure} onChange={e => setNewFlight({ ...newFlight, departure: e.target.value })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Vehicle ID:</label>
                  <input type="text" value={newFlight.vehicleId} onChange={e => setNewFlight({ ...newFlight, vehicleId: e.target.value })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Revenue:</label>
                  <input type="number" value={newFlight.revenue} onChange={e => setNewFlight({ ...newFlight, revenue: e.target.value })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Operator Name:</label>
                  <input type="text" value={newFlight.operator.name} onChange={e => setNewFlight({ ...newFlight, operator: { ...newFlight.operator, name: e.target.value } })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Operator Email:</label>
                  <input type="email" value={newFlight.operator.email} onChange={e => setNewFlight({ ...newFlight, operator: { ...newFlight.operator, email: e.target.value } })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Operator Password:</label>
                  <input type="password" value={newFlight.operator.password} onChange={e => setNewFlight({ ...newFlight, operator: { ...newFlight.operator, password: e.target.value } })} required style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Operator Role:</label>
                  <select value={newFlight.operator.role} onChange={e => setNewFlight({ ...newFlight, operator: { ...newFlight.operator, role: e.target.value } })} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                    <option value="operator">Operator</option>
                    <option value="admin">Admin</option>
                    <option value="support">Support</option>
                  </select>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Operator Deleted:</label>
                  <select value={newFlight.operator.isDeleted} onChange={e => setNewFlight({ ...newFlight, operator: { ...newFlight.operator, isDeleted: e.target.value === 'true' } })} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                    <option value={false}>False</option>
                    <option value={true}>True</option>
                  </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <button type="button" onClick={() => setShowFlightModal(false)} style={{ padding: '10px 20px' }}>Cancel</button>
                  <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>Add Flight</button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* Trash button to open modal */}
      <div style={{ marginBottom: '24px', textAlign: 'right' }}>
        <button className="btn-adjust" onClick={handleOpenTrash} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span role="img" aria-label="trash">🗑️</span> Trash
        </button>
      </div>
    </>
  );
};

export default AdminDashboard;