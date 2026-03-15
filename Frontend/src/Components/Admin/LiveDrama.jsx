import React from 'react';
import '../../Css/AdminDashboard.css';

const LiveDrama = ({ stats = [], activities = [], updatedAt }) => {
  const systemHealthStat = (stats || []).find(s => s.title === 'System Health');
  const systemHealth = systemHealthStat ? systemHealthStat.value : '100%';

  const formatTime = (t) => {
    try { return t ? new Date(t).toLocaleString() : '—'; } catch { return '—'; }
  };

  const relativeTime = (t) => {
    if (!t) return '—';
    const now = Date.now();
    const diff = now - new Date(t).getTime();
    const s = Math.floor(diff / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
  };

  const renderOperatorRoute = (a) => {
    const operator = a.operatorName || a.createdBy || a.user || 'Operator';
    const routeName = a.routeName || a.routeId || (a.from && a.to ? `${a.from} → ${a.to}` : 'new route');
    return (
      <div className="activity-item" style={{ padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontWeight: 800 }}><span style={{ marginRight: 8 }}>🛣️</span>{operator} added a new route — {routeName}</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>{a.from || ''}{a.from && a.to ? ' → ' : ''}{a.to || ''}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="badge-status" style={{ fontSize: 11 }}>{relativeTime(a.createdAt)}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6 }}>{formatTime(a.createdAt)}</div>
          </div>
        </div>
      </div>
    );
  };

  const renderOperatorTrip = (a) => {
    const operator = a.operatorName || a.createdBy || a.user || 'Operator';
    const tripId = a.tripId || a._id || 'trip';
    const route = a.routeName || a.routeId || '';
    return (
      <div className="activity-item" style={{ padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontWeight: 800 }}><span style={{ marginRight: 8 }}>🚍</span>{operator} added a new trip — {tripId}{route ? ` on ${route}` : ''}</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>{a.from || ''}{a.from && a.to ? ' → ' : ''}{a.to || ''}</div>
            <div style={{ marginTop: 8 }}>
              {a.seats && <span className="status-pill ontime" style={{ marginRight: 8 }}>{a.seats} seats</span>}
              {a.price != null && <span className="badge-root">${Number(a.price).toFixed(2)}</span>}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="badge-status" style={{ fontSize: 11 }}>{relativeTime(a.departureTime || a.createdAt)}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6 }}>{formatTime(a.departureTime || a.createdAt)}</div>
          </div>
        </div>
      </div>
    );
  };

  const renderUserAdded = (a) => {
    const name = a.username || a.userName || a.name || a.fullName || a.createdBy || a.operatorName || 'New User';
    const role = (a.role || a.userRole || a.newRole || '').toString().toLowerCase();
    const label = role === 'admin' ? 'Admin' : role === 'operator' ? 'Operator' : 'User';
    return (
      <div className="activity-item" style={{ padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 800 }}><span style={{ marginRight: 8 }}>👤</span>{label} added — {name}</div>
            {a.email && <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>{a.email}</div>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="badge-status" style={{ fontSize: 11 }}>{relativeTime(a.createdAt)}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6 }}>{formatTime(a.createdAt)}</div>
          </div>
        </div>
      </div>
    );
  };

  const renderBooking = (a) => (
    <div className="activity-item" style={{ padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 700 }}><span style={{ marginRight: 8 }}>🧾</span>{a.bookingId || a._id} — {a.status || 'booking'}</div>
          <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>{a.from || ''}{a.from && a.to ? ' → ' : ''}{a.to || ''}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="badge-status" style={{ fontSize: 11 }}>{relativeTime(a.createdAt)}</div>
          <div style={{ fontSize: 13, marginTop: 6 }}><strong>Amount:</strong> ${Number(a.amount || 0).toFixed(2)}</div>
        </div>
      </div>
    </div>
  );

  const renderFallback = (a, idx) => (
    <div key={a._id || idx} style={{ padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 700 }}>{a.title || 'Event'}</div>
          <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>{formatTime(a.createdAt)}</div>
        </div>
        <div style={{ fontSize: 12, color: '#94A3B8' }}>{relativeTime(a.createdAt)}</div>
      </div>
    </div>
  );

  const renderActivity = (a, idx) => {
    // Detect user added (admin/operator)
    const isUserAdded = (
      a.type === 'user_created' || a.event === 'user_created' || (a.action && a.action.toString().startsWith('create_') && (a.username || a.name || a.userName)) || a.role === 'admin' || a.role === 'operator' || a.userRole === 'admin' || a.userRole === 'operator'
    );
    // Detect route/trip/booking
    const isRoute = a.type === 'route_created' || a.event === 'route_created' || a.action === 'create_route' || a.routeId || a.routeName;
    const isTrip = a.type === 'trip_created' || a.event === 'trip_created' || a.action === 'create_trip' || a.tripId || (a.price && a.seats && (a.from || a.to));
    const isBooking = a.bookingId || a.status || a.amount != null;

    if (isUserAdded) return <div key={a._id || idx}>{renderUserAdded(a)}</div>;
    if (isRoute) return <div key={a._id || idx}>{renderOperatorRoute(a)}</div>;
    if (isTrip) return <div key={a._id || idx}>{renderOperatorTrip(a)}</div>;
    if (isBooking) return <div key={a._id || idx}>{renderBooking(a)}</div>;
    return renderFallback(a, idx);
  };

  return (
    <div className="live-drama">
      {systemHealth && (String(systemHealth).replace('%','') < 100) && (
        <div className="live-alert">⚠️ System health degraded — {systemHealth} — check issues</div>
      )}

      <div style={{ marginTop: 10 }}>
        <h3 style={{ margin: '8px 0' }}>Live Drama</h3>
        <div style={{ fontSize: 12, color: '#64748B', marginBottom: 8 }}>Last update: {updatedAt ? new Date(updatedAt).toLocaleTimeString() : '—'}</div>
        <div className="activity-list">
          {activities && activities.length > 0 ? (
            activities.map((a, i) => renderActivity(a, i))
          ) : (
            <div style={{ color: '#94A3B8' }}>No recent activity.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveDrama;
