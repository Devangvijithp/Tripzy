import React, { useState, useEffect } from 'react';

const CarrierTrips = () => {
  const [filter, setFilter] = useState('all');
  const [trips, setTrips] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateTrip, setShowCreateTrip] = useState(false);
  const [operatorEmail, setOperatorEmail] = useState("");

  useEffect(() => {
    // Get operator email from localStorage
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.email) {
      setOperatorEmail(user.email);
    }
  }, []);

  useEffect(() => {
    if (operatorEmail) {
      // Fetch trips for this operator
      fetch(`http://localhost:5000/api/trips/operator/${encodeURIComponent(operatorEmail)}`)
        .then(res => res.json())
        .then(data => {
          setTrips(Array.isArray(data) ? data : []);
          setLoading(false);
        })
        .catch(err => {
          console.error("Error fetching trips:", err);
          setTrips([]);
          setLoading(false);
        });

      // Fetch flights and group into chains for creating trips (multi-leg support)
      (async () => {
        try {
          const fRes = await fetch(`http://localhost:5000/api/flights/operator/${encodeURIComponent(operatorEmail)}`);
          const fData = await fRes.json();
          const flights = Array.isArray(fData) ? fData : (fData.data || []);

          // fetch airports to map codes -> names
          const aRes = await fetch('http://localhost:5000/api/airports/suggest?q=');
          const aData = await aRes.json();
          const amap = {};
          (Array.isArray(aData) ? aData : []).forEach(a => { amap[a.code] = a; });
          // group flights into connected chains (multi-leg routes)
          const byFrom = {};
          const byId = {};
          flights.forEach(f => {
            byId[f._id] = f;
            byFrom[f.from] = byFrom[f.from] || [];
            byFrom[f.from].push(f);
          });

          const visited = new Set();
          const chains = [];

          for (const f of flights) {
            if (visited.has(f._id)) continue;
            const chain = [f];
            visited.add(f._id);
            let cur = f;
            while (byFrom[cur.to]) {
              const next = byFrom[cur.to].find(nf => !visited.has(nf._id));
              if (!next) break;
              chain.push(next);
              visited.add(next._id);
              cur = next;
            }
            chains.push(chain);
          }

          const mapped = chains.map(chain => {
            const first = chain[0];
            const last = chain[chain.length - 1];
            const code = `RT-${chain.map(c => c.from).join('-')}-${last.to}`;
            const path = chain.map(c => c.from).concat([last.to]);
            const price = chain.reduce((s, c) => s + (c.price || 0), 0);
            return {
              _id: first._id,
              code,
              path,
              origin: first.from,
              originName: (amap[first.from] && amap[first.from].city) || '',
              destination: last.to,
              destinationName: (amap[last.to] && amap[last.to].city) || '',
              frequency: chain.length > 1 ? `${chain.length} legs` : new Date(first.departure).toLocaleString(),
              vehicle: chain.map(c => c.vehicleId || '-').join(', '),
              status: 'Active',
              price,
              rawChain: chain
            };
          });

          setRoutes(mapped);
        } catch (err) {
          console.error('Error fetching flights or airports for routes', err);
          setRoutes([]);
        }
      })();
    }
  }, [operatorEmail]);

  const filteredTrips = trips.filter((trip) => {
    if (filter === 'all') return true;
    if (filter === 'scheduled') return trip.status === 'Scheduled';
    if (filter === 'on-time') return trip.status === 'On Time';
    if (filter === 'delayed') return trip.status === 'Delayed';
    if (filter === 'cancelled') return trip.status === 'Cancelled';
    return true;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled': return '#3B82F6';
      case 'On Time': return '#10B981';
      case 'Delayed': return '#F59E0B';
      case 'Departed': return '#8B5CF6';
      case 'Arrived': return '#06B6D4';
      case 'Cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading trips...</div>;
  }

  return (
    <>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">Manage Trips</h1>
          <p style={{ color: '#64748B', marginTop: '8px' }}>
            View and manage scheduled trips for your routes.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="btn-adjust" onClick={() => setShowCreateTrip(true)}>
            <span style={{ marginRight: '8px' }}>➕</span> Create Trip
          </button>
          <button className="btn-primary">Schedule Trip</button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button
          className={filter === 'all' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('all')}
        >
          All Trips ({trips.length})
        </button>
        <button
          className={filter === 'scheduled' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('scheduled')}
        >
          Scheduled ({trips.filter(t => t.status === 'Scheduled').length})
        </button>
        <button
          className={filter === 'on-time' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('on-time')}
        >
          On Time ({trips.filter(t => t.status === 'On Time').length})
        </button>
        <button
          className={filter === 'delayed' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('delayed')}
        >
          Delayed ({trips.filter(t => t.status === 'Delayed').length})
        </button>
        <button
          className={filter === 'cancelled' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('cancelled')}
        >
          Cancelled ({trips.filter(t => t.status === 'Cancelled').length})
        </button>
      </div>

      {trips.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px', color: '#64748B' }}>
          <h3>No trips found</h3>
          <p>Create your first trip from one of your routes.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
          {filteredTrips.map((trip) => (
            <div key={trip._id} style={{ 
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
                <div style={{ fontWeight: '800', fontSize: '16px', color: '#0F172A' }}>{trip.tripId}</div>
                <span
                  style={{
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: 'white',
                    backgroundColor: getStatusColor(trip.status)
                  }}
                >
                  {trip.status}
                </span>
              </div>
              <div>
                <div style={{ fontWeight: '800', fontSize: '14px', marginBottom: '4px' }}>
                  {(trip.path && trip.path.length > 1) ? trip.path.join(' ➜ ') : `${trip.origin} → ${trip.destination}`}
                </div>
                <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                  {(trip.path && trip.path.length > 1) ? `Route: ${trip.path.join(' - ')}` : `Route: ${trip.origin}-${trip.destination}`}
                </div>
              </div>
              <div style={{ fontSize: '13px', color: '#64748B' }}>
                <strong>Date:</strong> {trip.departureDate}
              </div>
              <div style={{ fontSize: '13px', color: '#64748B' }}>
                <strong>Time:</strong> {trip.departureTime}
              </div>
              <div style={{ fontSize: '13px', color: '#64748B' }}>
                <strong>Plane:</strong> {trip.vehicleType} ({trip.vehicleId})
              </div>
              <div style={{ fontSize: '13px', color: '#64748B' }}>
                <strong>Capacity:</strong> {trip.bookedSeats}/{trip.capacity}
              </div>
              <div style={{ fontSize: '13px', color: '#64748B' }}>
                <strong>Price:</strong> ${trip.price}
              </div>
              <div style={{ marginTop: 'auto', textAlign: 'right' }}>
                <button className="btn-manage">Manage</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateTrip && (
        <CreateTripModal
          routes={routes}
          onClose={() => setShowCreateTrip(false)}
          onTripCreated={() => {
            // Refresh trips data
            if (operatorEmail) {
              fetch(`http://localhost:5000/api/trips/operator/${encodeURIComponent(operatorEmail)}`)
                .then(res => res.json())
                .then(data => setTrips(Array.isArray(data) ? data : []));
            }
          }}
        />
      )}
    </>
  );
};

// Create Trip Modal Component
const CreateTripModal = ({ routes, onClose, onTripCreated }) => {
  const [selectedRoute, setSelectedRoute] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pricePerSeat, setPricePerSeat] = useState("");

  const operatorEmail = JSON.parse(localStorage.getItem("user"))?.email || "";

  useEffect(() => {
    if (operatorEmail) {
      fetch(`http://localhost:5000/api/planes/operator/${encodeURIComponent(operatorEmail)}`)
        .then(res => res.json())
        .then(data => setVehicles(Array.isArray(data) ? data : []))
        .catch(() => setVehicles([]));
    }
  }, [operatorEmail]);

  const selectedRouteData = routes.find(route => route._id === selectedRoute);

  useEffect(() => {
    if (selectedRouteData) setPricePerSeat(selectedRouteData.price || "");
    else setPricePerSeat("");
  }, [selectedRouteData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!selectedRoute || !departureDate || !departureTime || !selectedVehicle || pricePerSeat === "") {
      setError("Please fill in all required fields (including seat price)");
      setLoading(false);
      return;
    }

    try {
      const selectedVehicleData = vehicles.find(v => v._id === selectedVehicle);

      const res = await fetch("http://localhost:5000/api/trips/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId: selectedRoute,
          departureDate,
          departureTime,
          arrivalDate,
          arrivalTime,
          vehicleId: selectedVehicleData.vehicleId,
          vehicleType: selectedVehicleData.type,
          capacity: selectedVehicleData.capacity,
          price: Number(pricePerSeat),
          path: selectedRouteData.path || undefined,
          rawChain: selectedRouteData.rawChain || undefined
        })
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error((errBody && errBody.message) || 'Failed to create trip');
      }

      setSuccess("Trip created successfully!");
      setTimeout(() => {
        onTripCreated();
        onClose();
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to create trip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Create Trip</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label>Route
            <select value={selectedRoute} onChange={e => setSelectedRoute(e.target.value)} required>
              <option value="">Select a route</option>
              {routes.map(route => (
                <option key={route._id} value={route._id}>
                  {(route.path && route.path.length) ? route.path.join(' ➜ ') : `${route.origin} → ${route.destination}`} (${route.price})
                </option>
              ))}
            </select>
          </label>

          <label>Vehicle
            <select value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)} required>
              <option value="">Select a vehicle</option>
              {vehicles.map(vehicle => (
                <option key={vehicle._id} value={vehicle._id}>
                  {vehicle.type} - {vehicle.model} (ID: {vehicle.vehicleId})
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <label>Departure Date
              <input type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} required />
            </label>
            <label>Departure Time
              <input type="time" value={departureTime} onChange={e => setDepartureTime(e.target.value)} required />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <label>Arrival Date (Optional)
              <input type="date" value={arrivalDate} onChange={e => setArrivalDate(e.target.value)} />
            </label>
            <label>Arrival Time (Optional)
              <input type="time" value={arrivalTime} onChange={e => setArrivalTime(e.target.value)} />
            </label>
          </div>

          <label>Price per seat
            <input
              type="number"
              min="0"
              step="0.01"
              value={pricePerSeat}
              onChange={e => setPricePerSeat(e.target.value)}
              required
            />
          </label>

          {selectedRouteData && selectedVehicle && (
            <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>
              <strong>Trip Summary:</strong><br />
              Route: {(selectedRouteData.path && selectedRouteData.path.length) ? selectedRouteData.path.join(' ➜ ') : `${selectedRouteData.origin} → ${selectedRouteData.destination}`}<br />
              Price: $<span>{pricePerSeat}</span><br />
              Vehicle: {vehicles.find(v => v._id === selectedVehicle)?.type} ({vehicles.find(v => v._id === selectedVehicle)?.capacity} seats)
            </div>
          )}

          <button type="submit" disabled={loading} style={{ marginTop: '12px' }}>
            {loading ? "Creating..." : "Create Trip"}
          </button>
          <button type="button" onClick={onClose} style={{ background: '#ddd' }}>Cancel</button>
        </form>
        {error && <div style={{ color: 'red', marginTop: '12px' }}>{error}</div>}
        {success && <div style={{ color: 'green', marginTop: '12px' }}>{success}</div>}
      </div>
    </div>
  );
};

export default CarrierTrips;