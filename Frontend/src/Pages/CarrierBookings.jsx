import React, { useState } from 'react';

const CarrierBookings = () => {
  const [filter, setFilter] = useState('all');

  const bookings = [
    {
      id: 'B-001',
      passenger: 'John Doe',
      trip: 'T-001 (DEL-BOM)',
      date: '2026-03-15',
      seats: 2,
      status: 'Confirmed',
      amount: '$250'
    },
    {
      id: 'B-002',
      passenger: 'Jane Smith',
      trip: 'T-002 (BOM-BLR)',
      date: '2026-03-15',
      seats: 1,
      status: 'Pending',
      amount: '$120'
    },
    {
      id: 'B-003',
      passenger: 'Alice Johnson',
      trip: 'T-003 (HYD-MAA)',
      date: '2026-03-16',
      seats: 3,
      status: 'Cancelled',
      amount: '$360'
    },
    {
      id: 'B-004',
      passenger: 'Bob Brown',
      trip: 'T-004 (DEL-DXB)',
      date: '2026-03-16',
      seats: 1,
      status: 'Confirmed',
      amount: '$500'
    },
    {
      id: 'B-005',
      passenger: 'Charlie Wilson',
      trip: 'T-005 (BLR-CCU)',
      date: '2026-03-17',
      seats: 2,
      status: 'Refunded',
      amount: '$200'
    }
  ];

  const filteredBookings = bookings.filter((booking) => {
    if (filter === 'all') return true;
    return booking.status.toLowerCase() === filter;
  });

  return (
    <>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">Manage Bookings</h1>
          <p style={{ color: '#64748B', marginTop: '8px' }}>
            View and manage passenger bookings for your trips.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="btn-adjust">
            <span style={{ marginRight: '8px' }}>📊</span> Export
          </button>
          <button className="btn-primary">View Reports</button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button
          className={filter === 'all' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('all')}
        >
          All Bookings ({bookings.length})
        </button>
        <button
          className={filter === 'confirmed' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('confirmed')}
        >
          Confirmed ({bookings.filter(b => b.status === 'Confirmed').length})
        </button>
        <button
          className={filter === 'pending' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('pending')}
        >
          Pending ({bookings.filter(b => b.status === 'Pending').length})
        </button>
        <button
          className={filter === 'cancelled' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('cancelled')}
        >
          Cancelled ({bookings.filter(b => b.status === 'Cancelled').length})
        </button>
        <button
          className={filter === 'refunded' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('refunded')}
        >
          Refunded ({bookings.filter(b => b.status === 'Refunded').length})
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
        {filteredBookings.map((booking) => (
          <div key={booking.id} style={{ 
            backgroundColor: '#fff', 
            padding: '24px', 
            borderRadius: '12px', 
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: '800', fontSize: '16px', color: '#0F172A' }}>{booking.id}</div>
              <span
                className={`status-pill ${booking.status.toLowerCase() === 'confirmed' ? 'ontime' : booking.status.toLowerCase() === 'pending' ? 'pending' : booking.status.toLowerCase() === 'cancelled' ? 'cancelled' : 'refunded'}`}
              >
                {booking.status}
              </span>
            </div>
            <div>
              <div style={{ fontWeight: '800', fontSize: '14px', marginBottom: '4px' }}>
                {booking.passenger}
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                Trip: {booking.trip}
              </div>
            </div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>
              <strong>Date:</strong> {booking.date}
            </div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>
              <strong>Seats:</strong> {booking.seats}
            </div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>
              <strong>Amount:</strong> {booking.amount}
            </div>
            <div style={{ marginTop: 'auto', textAlign: 'right' }}>
              <button className="btn-manage">Manage</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default CarrierBookings;