import React, { useState, useEffect } from 'react';

const CreateRouteModal = ({ onClose, setRefresh }) => {
  const [legsCount, setLegsCount] = useState(1);
  const [legs, setLegs] = useState([
    { from: "", to: "" }
  ]);
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    // Fetch all airports for dropdown
    fetch("http://localhost:5000/api/airports/suggest?q=")
      .then(res => res.json())
      .then(data => setAirports(data))
      .catch(() => setAirports([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    
    // Validate each leg (only from/to required)
    for (let i = 0; i < legs.length; i++) {
      const leg = legs[i];
      const fromAirport = airports.find(airport => airport.code === leg.from);
      const toAirport = airports.find(airport => airport.code === leg.to);
      if (!fromAirport) {
        setError(`Please select a valid departure airport for leg ${i + 1}`);
        setLoading(false);
        return;
      }
      if (!toAirport) {
        setError(`Please select a valid arrival airport for leg ${i + 1}`);
        setLoading(false);
        return;
      }
    }

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      // Create each flight (route) sequentially — only send from/to and operator info
      const results = [];
      for (const leg of legs) {
        const res = await fetch("http://localhost:5000/api/flights/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            from: leg.from,
            to: leg.to,
            airline: user?.name || "Airline",
            operator: {
              email: user?.email || "",
              name: user?.name || "Operator"
            }
          })
        });
        if (!res.ok) {
          let body = {};
          try { body = await res.json(); } catch (e) {}
          throw new Error(body.error || body.message || 'Failed creating one of the routes');
        }
        results.push(await res.json());
      }

      setSuccess(`Created ${results.length} route(s) successfully!`);
      // reset form
      setLegs([{ from: "", to: "" }]);
      setLegsCount(1);
      onClose();
      setRefresh(prev => prev + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // handle legs count change
  const handleLegsCountChange = (n) => {
    const num = Math.max(1, Number(n) || 1);
    setLegsCount(num);
    setLegs(prev => {
      const next = prev.slice(0, num);
      while (next.length < num) {
        // when adding a new leg, chain its 'from' to the previous leg's 'to' if available
        const prevLeg = next[next.length - 1] || { to: '' };
        next.push({ from: prevLeg.to || '', to: "" });
      }
      return next;
    });
  };

  const updateLeg = (index, field, value) => {
    setLegs(prev => {
      const next = prev.map((l, i) => i === index ? { ...l, [field]: value } : { ...l });
      // if user updated 'to', auto-fill next leg's 'from' to chain routes
      if (field === 'to' && index < next.length - 1) {
        next[index + 1] = { ...next[index + 1], from: value };
      }
      return next;
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Create Route / Trip</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label>Number of Routes
            <input type="number" min={1} value={legsCount} onChange={e => handleLegsCountChange(e.target.value)} />
          </label>

          {legs.map((leg, idx) => (
            <div key={idx} style={{ padding: '8px', borderRadius: 8, background: '#fbfbfd' }}>
              <div style={{ fontWeight: 800, marginBottom: 8 }}>Route {idx + 1}</div>
              <label>From Airport
                <select value={leg.from} onChange={e => updateLeg(idx, 'from', e.target.value)} required disabled={idx > 0}>
                  <option value="">Select departure airport</option>
                  {airports.map(airport => (
                    <option key={airport._id} value={airport.code}>
                      {airport.code} - {airport.city} ({airport.name})
                    </option>
                  ))}
                </select>
                {idx > 0 && <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>Chained from previous route's destination</div>}
              </label>
              <label>To Airport
                <select value={leg.to} onChange={e => updateLeg(idx, 'to', e.target.value)} required>
                  <option value="">Select arrival airport</option>
                  {airports.map(airport => (
                    <option key={airport._id} value={airport.code}>
                      {airport.code} - {airport.city} ({airport.name})
                    </option>
                  ))}
                </select>
              </label>
              {/* removed departure/arrival/price/vehicle fields as requested */}
            </div>
          ))}

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Route(s)"}</button>
            <button type="button" onClick={onClose} style={{ background: '#ddd' }}>Cancel</button>
          </div>
        </form>
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {success && <div style={{ color: 'green' }}>{success}</div>}
      </div>
    </div>
  );
};

export default CreateRouteModal;
