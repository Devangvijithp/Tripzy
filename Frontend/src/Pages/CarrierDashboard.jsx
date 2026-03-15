import React, { useState, useEffect } from 'react';
import StatCard from '../Components/Admin/StatCard';
import ActionCard from '../Components/Carrier/ActionCard';
import AddVehicleModal from '../Components/Carrier/AddVehicleModal';
import CreateRouteModal from '../Components/Carrier/CreateRouteModal';

const CarrierDashboard = () => {
  const [stats, setStats] = useState([]);
  const [trips, setTrips] = useState([]);
  const [carrierName, setCarrierName] = useState("");
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showCreateRoute, setShowCreateRoute] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleRevenue, setVehicleRevenue] = useState([]);
  const [airlineRevenue, setAirlineRevenue] = useState([]);
  const [refresh, setRefresh] = useState(0);
  const [operatorEmail, setOperatorEmail] = useState("");

  useEffect(() => {
    // Get carrier name and email from localStorage user
    const user = JSON.parse(localStorage.getItem("user"));
    console.log("User from localStorage:", user);
    
    if (user) {
      // Get email
      if (user.email) {
        setOperatorEmail(user.email);
        console.log("Operator Email:", user.email);
      }
      
      // Set carrier name
      if (user.name) {
        setCarrierName(user.name);
      } else if (user.carrier) {
        setCarrierName(user.carrier);
      } else {
        setCarrierName("Carrier");
      }
    } else {
      console.log("No user found in localStorage");
      setCarrierName("Carrier");
    }
  }, []);

  // Fetch vehicles and trips for this operator
  useEffect(() => {
    if (operatorEmail) {
      // Fetch planes for this operator
      fetch(`http://localhost:5000/api/planes/operator/${encodeURIComponent(operatorEmail)}`)
        .then(res => res.json())
        .then(data => setVehicles(Array.isArray(data) ? data : []))
        .catch(err => {
          console.error('Error fetching planes:', err);
          setVehicles([]);
        });

      // Fetch trips/flights from backend for this operator
      fetch(`http://localhost:5000/api/flights/operator/${encodeURIComponent(operatorEmail)}`)
        .then(res => res.json())
        .then(data => setTrips(Array.isArray(data) ? data : []))
        .catch(() => setTrips([]));

      // Fetch aggregated revenue per plane for this operator
      fetch(`http://localhost:5000/api/bookings/operator/${encodeURIComponent(operatorEmail)}/vehicle-revenue`)
        .then(res => res.json())
        .then(data => {
          if (data && data.success && Array.isArray(data.data)) setVehicleRevenue(data.data);
          else setVehicleRevenue([]);
        })
        .catch(err => {
          console.error('Error fetching vehicle revenue:', err);
          setVehicleRevenue([]);
        });

      // Fetch aggregated revenue per airline for this operator
      fetch(`http://localhost:5000/api/bookings/operator/${encodeURIComponent(operatorEmail)}/airline-revenue`)
        .then(res => res.json())
        .then(data => {
          if (data && data.success && Array.isArray(data.data)) setAirlineRevenue(data.data);
          else setAirlineRevenue([]);
        })
        .catch(err => {
          console.error('Error fetching airline revenue:', err);
          setAirlineRevenue([]);
        });
    } else {
      setTrips([]);
      setVehicles([]);
    }
  }, [operatorEmail, refresh]);

  // Listen for booking events to refresh data (so revenue updates when a new booking is made)
  useEffect(() => {
    const handler = (e) => {
      setRefresh(r => r + 1);
    };
    window.addEventListener('booking:created', handler);
    return () => window.removeEventListener('booking:created', handler);
  }, []);

  // Recalculate stats whenever vehicles or trips change
  useEffect(() => {
    const activeRoutes = trips.reduce((acc, flight) => {
      const route = `${flight.from}-${flight.to}`;
      acc.add(route);
      return acc;
    }, new Set());
    const todaysTrips = trips.filter(flight => {
      const depDate = new Date(flight.departure);
      const today = new Date();
      return depDate.toDateString() === today.toDateString();
    });
    // Total revenue computed from bookings aggregated per airline by backend (preferred)
    const revenueFromAirlines = airlineRevenue.reduce((s, v) => s + (v.revenue || 0), 0);
    setStats([
      { id: 1, title: "Total Planes", value: vehicles.length.toString(), trend: "" },
      { id: 2, title: "Active Routes", value: activeRoutes.size.toString(), trend: "" },
      { id: 3, title: "Today's Trips", value: todaysTrips.length.toString(), subtext: "On schedule" },
      { id: 4, title: "Revenue", value: `$${revenueFromAirlines.toLocaleString()}`, trend: "" }
    ]);
  }, [vehicles, trips, vehicleRevenue, airlineRevenue]);

  // rest of component UI
  
  return (
    <div>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">Sup, {carrierName}! 👋</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-adjust" onClick={() => setShowAddVehicle(true)}>+ Add Plane</button>
          <button className="btn-adjust" onClick={() => setShowCreateRoute(true)}>🗺️ Create Route / Trip</button>
        </div>
      </header>

      {showAddVehicle && <AddVehicleModal onClose={() => setShowAddVehicle(false)} setRefresh={setRefresh} />}
      {showCreateRoute && (
        <CreateRouteModal onClose={() => setShowCreateRoute(false)} setRefresh={setRefresh} />
      )}

      <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
        {stats.map(stat => (
          <StatCard key={stat.id} title={stat.title} value={stat.value} subtext={stat.subtext} />
        ))}
      </div>

      <div className="card-container" style={{ marginTop: '32px' }}>
        <div className="table-header">
          <h3 className="table-title">Upcoming Trips Status</h3>
          <button className="btn-adjust">View All Schedule</button>
        </div>
        <table className="carrier-table">
          <thead>
            <tr>
              <th>FLIGHT / TRIP ID</th>
              <th>ROUTE</th>
              <th>DEPARTURE</th>
              <th>BOOKED SEATS</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {trips.length === 0 ? (
              <tr><td colSpan="6">No trips found</td></tr>
            ) : (
              trips.map((trip, idx) => (
                <TripRow
                  key={trip._id || idx}
                  id={trip.airline || "N/A"}
                  route={`${trip.from} ➔ ${trip.to}`}
                  time={trip.departure}
                  load={"-"}
                  percent={"-"}
                  status={"On Time"}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

        <div className="card-container" style={{ marginTop: '24px' }}>
          <div className="table-header">
            <h3 className="table-title">Revenue by Airline</h3>
          </div>
          <table className="carrier-table">
            <thead>
              <tr>
                <th>AIRLINE</th>
                <th>BOOKINGS</th>
                <th>REVENUE</th>
              </tr>
            </thead>
            <tbody>
              {airlineRevenue.length === 0 ? (
                <tr><td colSpan="3">No airline revenue data</td></tr>
              ) : (
                airlineRevenue.map((a, i) => (
                  <tr key={a.airline || i}>
                    <td style={{ fontWeight: 700 }}>{a.airline || '—'}</td>
                    <td>{a.bookings || 0}</td>
                    <td style={{ fontWeight: 800 }}>${(a.revenue || 0).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      <div className="card-container" style={{ marginTop: '24px' }}>
        <div className="table-header">
          <h3 className="table-title">Revenue by Plane</h3>
        </div>
        <table className="carrier-table">
          <thead>
            <tr>
              <th>PLANE ID</th>
              <th>BOOKINGS</th>
              <th>REVENUE</th>
            </tr>
          </thead>
          <tbody>
            {vehicleRevenue.length === 0 ? (
              <tr><td colSpan="3">No revenue data</td></tr>
            ) : (
              vehicleRevenue.map((v, i) => (
                <tr key={v.vehicleId || i}>
                  <td style={{ fontWeight: 700 }}>{v.vehicleId || '—'}</td>
                  <td>{v.bookings || 0}</td>
                  <td style={{ fontWeight: 800 }}>${(v.revenue || 0).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Sub-components moved to ../Components/Carrier (ActionCard, AddVehicleModal, CreateRouteModal)

const TripRow = ({ id, route, time, load, percent, status }) => (
  <tr>
    <td style={{ fontWeight: '800' }}>✈️ {id}</td>
    <td style={{ fontWeight: '700' }}>{route}</td>
    <td style={{ color: '#64748B' }}>{time}</td>
    <td>
        <span style={{ fontWeight: '700' }}>{load}</span> 
        <span style={{ marginLeft: '8px', color: '#10B981', fontWeight: '800', fontSize: '11px' }}>{percent}</span>
    </td>
    <td>
      <span className={`status-pill ${status === 'Delayed' ? 'delayed' : 'ontime'}`}>
        {status}
      </span>
    </td>
    <td><button className="btn-manage">Manage</button></td>
  </tr>
);

// CreateRouteModal moved to ../Components/Carrier/CreateRouteModal

export default CarrierDashboard;