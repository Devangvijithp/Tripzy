import React, { useState, useEffect } from 'react';
import StatCard from '../Components/Admin/StatCard';
import BookingTable from '../Components/Admin/BookingTable';
import axios from 'axios';
import BookingModal from '../Components/Admin/BookingModal';

const AllBookings = () => {
  const [filter, setFilter] = useState('All');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalAmount, setTotalAmount] = useState(null);
  const [totalActive, setTotalActive] = useState(null);
  const [search, setSearch] = useState('');
  const [modalBooking, setModalBooking] = useState(null);
  const [modalMode, setModalMode] = useState('view');

  // fetch bookings when component mounts
  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get('http://localhost:5000/api/bookings?limit=100');
        if (res.data && res.data.success) {
          setBookings(res.data.bookings || []);
        } else {
          setError('Failed to load bookings');
        }
      } catch (err) {
        setError(err.message || 'Fetch error');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  // fetch total bookings amount
  useEffect(() => {
    const fetchTotal = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/bookings/total');
        if (res.data && res.data.success) setTotalAmount(res.data.total || 0);
      } catch (err) {
        console.warn('Total fetch error', err.message || err);
      }
    };
    fetchTotal();
  }, []);

  // fetch active travelers count
  useEffect(() => {
    const fetchActive = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/bookings/active');
        if (res.data && res.data.success) setTotalActive(res.data.active || 0);
      } catch (err) {
        console.warn('Active fetch error', err.message || err);
      }
    };
    fetchActive();
  }, []);

  const viewBooking = (bookingId) => {
    const b = bookings.find(x => x.bookingId === bookingId);
    if (!b) return alert('Booking not found');
    setModalBooking(b);
    setModalMode('view');
  };

  const editBooking = (bookingId) => {
    const b = bookings.find(x => x.bookingId === bookingId);
    if (!b) return alert('Booking not found');
    setModalBooking(b);
    setModalMode('edit');
  };
  
  const [totalBookings, setTotalBookings] = useState(null);

  // fetch bookings count
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/bookings/count');
        if (res.data && res.data.success) setTotalBookings(res.data.count);
      } catch (err) {
        // ignore count errors
        console.warn('Count fetch error', err.message || err);
      }
    };
    fetchCount();
  }, []);

  return (
    <>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">All Bookings 🎟️</h1>
          <p style={{ color: '#64748B', marginTop: '8px' }}>
            Track the herd. View, manage, and cancel user trips in real-time.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-adjust">
             <span style={{marginRight: '8px'}}>📥</span> Export CSV
          </button>
          <button className="btn-new-admin">
            + Create Manual Booking
          </button>
        </div>
      </header>

      {/* Stats Row */}
      <div className="stats-grid">
        <StatCard title="Total Bookings" value={totalBookings !== null ? totalBookings.toLocaleString() : '—'} trend="+12% this month" />
        <StatCard title="Gross Volume" value={totalAmount !== null ? `$${Number(totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'} trend="+8.5% YoY" />
        <StatCard title="Active Travelers" value={totalActive !== null ? totalActive.toLocaleString() : '—'} subtext="Currently En Route" />
        <StatCard title="Cancellations" value="Coming soon" isNegative />
      </div>

      {/* Main Content Card */}
      <div className="card-container" style={{ marginTop: '32px' }}>
        <div className="table-header" style={{ marginBottom: '24px' }}>
          <h3 className="table-title">📖 Live Transaction Feed</h3>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="text" 
              placeholder="Search ID, Email, or Name..." 
              className="search-input" 
              style={{ width: '250px' }}
            />
            <select className="btn-adjust">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
            <button className="btn-adjust">Filter Roles</button>
          </div>
        </div>

        {loading && <div>Loading bookings…</div>}
        {error && <div style={{ color: 'red' }}>{error}</div>}

        <BookingTable bookings={bookings.filter((b) => {
          if (!search) return true;
          const q = search.toLowerCase();
          const passengers = (b.passengers || []).map(p => `${p.firstName} ${p.lastName}`).join(' ').toLowerCase();
          return (b.bookingId && b.bookingId.toLowerCase().includes(q)) ||
                 (b.contactEmail && b.contactEmail.toLowerCase().includes(q)) ||
                 passengers.includes(q);
        })} onView={viewBooking} onEdit={editBooking} />

        {modalBooking && (
          <BookingModal
            booking={modalBooking}
            mode={modalMode}
            onClose={() => setModalBooking(null)}
            onSave={async (bookingId, updated) => {
              // call backend PUT to update booking
              setLoading(true);
              try {
                const res = await axios.put(`http://localhost:5000/api/bookings/${bookingId}`, updated);
                if (res.data && res.data.success) {
                  // update local list
                  setBookings(prev => prev.map(b => b.bookingId === bookingId ? { ...b, ...res.data.booking } : b));
                  setModalBooking(res.data.booking);
                  setModalMode('view');
                } else {
                  alert('Update failed');
                }
              } catch (err) {
                alert(err.message || 'Update error');
              } finally {
                setLoading(false);
              }
            }}
          />
        )}
      </div>
    </>
  );
};

export default AllBookings;