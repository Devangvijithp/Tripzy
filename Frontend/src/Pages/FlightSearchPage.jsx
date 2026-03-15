import { useState, useEffect } from 'react';
import axios from 'axios';





export default function FlightSearchPage({ navigate, from, to, when, crew }) {
  const [filter, setFilter] = useState('Best Vibe');
  const [flights, setFlights] = useState([]);
  const [filters, setFilters] = useState({
    stops: [],
    airlines: [], 
    departure: [],
    class: []
  });

  // Generate sidebar filters dynamically from flights
  const sidebarFilters = [
    { title: 'Stops', opts: ['Any', 'Non-stop only', '1 Stop max'] },
    { title: 'Airlines', opts: [...new Set(flights.map(f => f.airline))].sort() },
    { title: 'Departure Time', opts: ['Morning', 'Afternoon', 'Evening'] },
  ];

  useEffect(() => {
    // only fetch if from/to are provided
    if (!from || !to) return;

    // Extract airport code (first 3 chars before the —)
    const fromCode = from.split(' — ')[0];
    const toCode = to.split(' — ')[0];

    const fetchFlights = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/flights/search?from=${fromCode}&to=${toCode}${when ? `&date=${when}` : ''}`
        );
        setFlights(res.data);
      } catch (err) {
        console.log('Error fetching flights:', err);
      }
    };

  fetchFlights();
}, [from, to]);

  const filteredFlights = flights.filter(f => {
    // Filter out past flights
    if (f.departureDate && new Date(f.departureDate) < new Date()) {
      return false;
    }


    if (filters.stops.length > 0 && !filters.stops.includes('Any')) {
      const stopsLower = f.stops.toLowerCase();
      if (filters.stops.includes('Non-stop only') && !stopsLower.includes('non-stop') && !stopsLower.includes('direct') && stopsLower !== 'nonstop') return false;
      if (filters.stops.includes('1 Stop max') && stopsLower.includes('2') ) return false;
    }
    if (filters.airlines.length > 0 && !filters.airlines.includes(f.airline)) return false;
    if (filters.departure.length > 0) {
      const hour = parseInt(f.departure.split(':')[0]);
      let match = false;
      if (filters.departure.includes('Morning') && hour >= 6 && hour < 12) match = true;
      if (filters.departure.includes('Afternoon') && hour >= 12 && hour < 18) match = true;
      if (filters.departure.includes('Evening') && hour >= 18 && hour < 24) match = true;
      if (!match) return false;
    }
    // class filter not implemented
    return true;
  });

  let sortedFlights = [...filteredFlights];
  if (filter === 'Fastest') {
    sortedFlights.sort((a, b) => {
      const aDur = parseInt(a.duration.split('h')[0]) * 60 + parseInt(a.duration.split('h')[1]?.split('m')[0] || 0);
      const bDur = parseInt(b.duration.split('h')[0]) * 60 + parseInt(b.duration.split('h')[1]?.split('m')[0] || 0);
      return aDur - bDur;
    });
  } else if (filter === 'Cheapest') {
    sortedFlights.sort((a, b) => a.price - b.price);
  } // Best Vibe as default
  return (
    <div>
     
      {/* ── Search bar ────────────────────────────────────── */}
      <div style={{ background: '#fff', padding: '12px 24px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px' }}>
        
        <button  onClick={() => navigate("home")} style={{ marginRight: 'auto', background: 'none', border: '1.5px solid #ddd', borderRadius: '6px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
          Back
        </button>
        <span style={{ fontWeight: 600 }}> ✈ {from || "From"} → {to || "Destination"} </span>
        <span style={{ color: '#ccc' }}>|</span>
        <span style={{ color: '#888' }}> 📅 {when || "Select Date"} </span>
        <span style={{ color: '#ccc' }}>|</span>
        <span style={{ color: '#888' }}>👤 {crew || 1} Passenger </span>
        <button onClick={() => navigate('home', {from, to, when, crew, mode: 'Plane'})} style={{ marginLeft: 'auto', background: 'none', border: '1.5px solid #ddd', borderRadius: '6px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
          Modify Search
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: 'calc(100vh - 100px)', background: '#f5f5f5' }}>

        {/* ── Sidebar ───────────────────────────────────── */}
        <div style={{ background: '#fff', borderRight: '1px solid #eee', padding: '20px' }}>
          {sidebarFilters.map(({ title, opts }) => {
            const key = title === 'Stops' ? 'stops' : title === 'Airlines' ? 'airlines' : title === 'Departure Time' ? 'departure' : 'class';
            return (
              <div key={title} style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px' }}>{title}</div>
                {opts.map(o => (
                  <div key={o} style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '7px', fontSize: '12px', color: '#555' }}>
                    <input 
                      type="checkbox" 
                      checked={filters[key].includes(o)} 
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFilters(prev => ({
                          ...prev,
                          [key]: checked ? [...prev[key], o] : prev[key].filter(v => v !== o)
                        }));
                      }}
                      style={{ accentColor: '#2563eb' }} 
                    />
                    {o}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* ── Results ───────────────────────────────────── */}
        <div style={{ padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>{sortedFlights.length} Flights Found</div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['Best Vibe', 'Fastest', 'Cheapest'].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 14px', borderRadius: '20px', border: filter === f ? '1.5px solid #111' : '1.5px solid #ddd', background: filter === f ? '#111' : '#fff', color: filter === f ? '#fff' : '#555', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  {f}
                </button>
              ))}
            </div>
          </div> 

          {sortedFlights.length === 0 ? (
              <p style={{ color: "#888", marginTop: "20px" }}>No flights found 😢</p>
            ) : (
              sortedFlights.map((f, i) => (
                <div
                  key={i}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "12px",
                    padding: "16px 20px",
                    marginTop: "14px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 120px",
                    alignItems: "center",
                    gap: "16px",
                    background: "#fff",
                    transition: "box-shadow 0.2s",
                    cursor: "pointer"
                  }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
                >
                  {/* Airline & Badge */}
                  <div>
                    <h3 style={{ margin: "0 0 4px 0", fontSize: "15px", fontWeight: 700 }}>{f.airline}</h3>
                    {f.badge && (
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "#fff",
                          backgroundColor: f.badgeColor,
                          borderRadius: "8px",
                          padding: "2px 6px",
                          textTransform: "uppercase"
                        }}
                      >
                        {f.badge}
                      </span>
                    )}
                    {f.extra && (
                      <div style={{ fontSize: "12px", color: "#555", marginTop: "4px" }}>{f.extra}</div>
                    )}
                  </div>

                  {/* Flight Info */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <div style={{ fontWeight: 600 }}>{f.from} → {f.to}</div>
                    <div style={{ fontSize: "13px", color: "#555" }}>{f.departure} - {f.arrival}</div>
                    <div style={{ fontSize: "12px", color: "#888" }}>{f.stops} · {f.duration}</div>
                  </div>

                  {/* Price */}
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "18px", fontWeight: 700, color: "#2563eb" }}>${(f.price || 0).toLocaleString()}</div>
                    <button
                      onClick={() => navigate('flight-booking', { flight: JSON.stringify(f), from, to, when, crew })}
                      style={{
                        marginTop: "6px",
                        backgroundColor: "#2563eb",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        padding: "6px 12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer"
                      }}
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))
            )}
          
          {/* Promo banner */}
          <div style={{ background: '#111', color: '#fff', borderRadius: '10px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
            <span style={{ fontSize: '16px' }}>🎓</span>
            <span style={{ flex: 1, fontSize: '13px', fontWeight: 600 }}>BROKE STUDENT? Unlock 15% off flights with your student ID. No cap.</span>
            <a href="https://www.youtube.com/watch?v=oHg5SJYRHA0" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 14px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', textDecoration: 'none' }}>Unlock Deal</a>
          </div>
        </div>
      </div>
    </div>
  );
}
