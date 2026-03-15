import React from 'react';

const BookingTable = ({ bookings = [], onView, onEdit, onDelete }) => {
  // If no bookings provided, fall back to mock data
  const transactions = bookings.length > 0 ? bookings.map((b) => ({
    id: b.bookingId || '#UNKNOWN',
    date: b.createdAt ? new Date(b.createdAt).toLocaleString() : '',
    user: (b.passengers && b.passengers.length > 0) ? `${b.passengers[0].firstName} ${b.passengers[0].lastName}` : 'Guest',
    email: b.contactEmail || '—',
    // prefer flight snapshot if available
    route: b.flight ? `${b.flight.airline || ''} ${b.flight.from || '—'} ✈️ ${b.flight.to || '—'}` : `${b.from || '—'} ✈️ ${b.to || '—'}`,
    departs: b.flight ? (b.flight.departure || b.when || '—') : (b.when || '—'),
    type: b.flightRef ? 'Flight' : 'Trip',
    amount: b.amount || 0,
    status: (b.status || '').toUpperCase()
  })) : [
    {
      id: "#TZ-89A4B2",
      date: "Oct 24, 2024 • 14:32",
      user: "Maya Johnson",
      email: "maya.j@genz.mail",
      route: "JFK ✈️ LHR",
      departs: "Nov 12, 08:00 AM",
      type: "Flight",
      amount: 840.00,
      status: "CONFIRMED"
    },
    {
      id: "#TZ-33C9F1",
      date: "Oct 23, 2024 • 09:15",
      user: "Liam Smith",
      email: "liam.s@trip.zn",
      route: "Penn 🚆 DC",
      departs: "Dec 01, 10:30 AM",
      type: "Train",
      amount: 89.00,
      status: "PENDING"
    }
  ];

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ textAlign: 'left', color: '#94A3B8', fontSize: '11px', fontWeight: '800', borderBottom: '1px solid #F1F5F9' }}>
          <th style={{ paddingBottom: '15px' }}>BOOKING ID & DATE</th>
          <th style={{ paddingBottom: '15px' }}>CUSTOMER VIBE</th>
          <th style={{ paddingBottom: '15px' }}>ROUTE</th>
          
          <th style={{ paddingBottom: '15px' }}>AMOUNT</th>
          <th style={{ paddingBottom: '15px' }}>STATUS</th>
          <th style={{ paddingBottom: '15px', textAlign: 'right' }}>ACTIONS</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((t) => (
          <tr key={t.id} style={{ borderBottom: '1px solid #F8FAFC' }}>
            <td style={{ padding: '20px 0' }}>
              <div style={{ fontWeight: '800', fontSize: '13px' }}>{t.id}</div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>{t.date}</div>
            </td>
            <td>
              <div>
                <div style={{ fontWeight: '800', fontSize: '13px' }}>{t.user}</div>
                <div style={{ fontSize: '11px', color: '#94A3B8' }}>{t.email}</div>
              </div>
            </td>
            <td>
              <div style={{ fontWeight: '800', fontSize: '13px' }}>{t.route}</div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>Departs: {t.departs}</div>
            </td>
            
            <td style={{ fontWeight: '900', fontSize: '14px' }}>${(t.amount || 0).toFixed(2)}</td>
            <td>
              <span className={`badge-status status-${(t.status || '').toLowerCase()}`}>
                {t.status}
              </span>
            </td>
            <td style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button className="icon-btn" onClick={() => onView && onView(t.id)}>👁️</button>
                <button className="icon-btn" onClick={() => onEdit && onEdit(t.id)}>✎</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default BookingTable;