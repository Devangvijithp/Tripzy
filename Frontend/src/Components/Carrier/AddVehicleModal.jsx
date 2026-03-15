import React, { useState } from 'react';

const AddVehicleModal = ({ onClose, setRefresh }) => {
  const [vehicleType, setVehicleType] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [model, setModel] = useState("");
  const [capacity, setCapacity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const res = await fetch("http://localhost:5000/api/planes/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId,
          type: vehicleType,
          model,
          capacity: Number(capacity),
          operator: {
            email: user?.email || "",
            name: user?.name || user?.carrier || "Operator"
          }
        })
      });
      if (!res.ok) {
        let body = {};
        try { body = await res.json(); } catch (e) {}
        throw new Error(body.error || body.message || "Failed to add plane");
      }
      setSuccess("Vehicle added successfully!");
      setVehicleType("");
      setVehicleId("");
      setModel("");
      setCapacity("");
      setTimeout(() => {
        setRefresh(prev => prev + 1);
        onClose();
      }, 700);
    } catch (err) {
      setError(err.message || "Failed to add plane");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Add Plane</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label>Plane Type
            <select value={vehicleType} onChange={e => setVehicleType(e.target.value)} required>
              <option value="">Select type</option>
              <option value="Aircraft">Aircraft</option>
              <option value="Bus">Bus</option>
            </select>
          </label>
          <label>Plane ID
            <input value={vehicleId} onChange={e => setVehicleId(e.target.value)} placeholder="Unique plane id" required />
          </label>
          <label>Model
            <input value={model} onChange={e => setModel(e.target.value)} placeholder="Model name" required />
          </label>
          <label>Capacity
            <input value={capacity} onChange={e => setCapacity(e.target.value)} type="number" placeholder="Number of seats" required />
          </label>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Plane'}</button>
            <button type="button" onClick={onClose} style={{ background: '#ddd' }}>Cancel</button>
          </div>
        </form>
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {success && <div style={{ color: 'green' }}>{success}</div>}
      </div>
    </div>
  );
};

export default AddVehicleModal;
