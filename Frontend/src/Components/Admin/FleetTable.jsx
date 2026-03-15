import React from 'react';

const FleetTable = () => {
  // Mock data for fleet and routes
  const fleetData = [
    {
      id: "AC-001",
      aircraft: "Boeing 737-800",
      route: "JFK ✈️ LAX",
      status: "ACTIVE",
      capacity: 162,
      utilization: "92%",
      nextMaintenance: "Dec 15, 2024"
    },
    {
      id: "AC-002",
      aircraft: "Airbus A320",
      route: "ORD ✈️ MIA",
      status: "MAINTENANCE",
      capacity: 150,
      utilization: "0%",
      nextMaintenance: "Nov 30, 2024"
    },
    {
      id: "AC-003",
      aircraft: "Boeing 787-9",
      route: "JFK ✈️ LHR",
      status: "ACTIVE",
      capacity: 290,
      utilization: "88%",
      nextMaintenance: "Jan 20, 2025"
    }
  ];

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ textAlign: 'left', color: '#94A3B8', fontSize: '11px', fontWeight: '800', borderBottom: '1px solid #F1F5F9' }}>
          <th style={{ paddingBottom: '15px' }}>AIRCRAFT ID</th>
          <th style={{ paddingBottom: '15px' }}>MODEL</th>
          <th style={{ paddingBottom: '15px' }}>ROUTE</th>
          <th style={{ paddingBottom: '15px' }}>STATUS</th>
          <th style={{ paddingBottom: '15px' }}>CAPACITY</th>
          <th style={{ paddingBottom: '15px' }}>UTILIZATION</th>
          <th style={{ paddingBottom: '15px' }}>NEXT MAINTENANCE</th>
          <th style={{ paddingBottom: '15px', textAlign: 'right' }}>ACTIONS</th>
        </tr>
      </thead>
      <tbody>
        {fleetData.map((item) => (
          <tr key={item.id} style={{ borderBottom: '1px solid #F8FAFC' }}>
            <td style={{ padding: '20px 0' }}>
              <div style={{ fontWeight: '800', fontSize: '13px' }}>{item.id}</div>
            </td>
            <td>
              <div style={{ fontWeight: '800', fontSize: '13px' }}>{item.aircraft}</div>
            </td>
            <td>
              <div style={{ fontWeight: '800', fontSize: '13px' }}>{item.route}</div>
            </td>
            <td>
              <span style={{ 
                padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700',
                backgroundColor: item.status === 'ACTIVE' ? '#DCFCE7' : '#FEF3C7',
                color: item.status === 'ACTIVE' ? '#166534' : '#92400E'
              }}>
                {item.status === 'ACTIVE' ? '🟢 Active' : '🟡 Maintenance'}
              </span>
            </td>
            <td style={{ fontWeight: '800', fontSize: '13px' }}>{item.capacity} seats</td>
            <td style={{ fontWeight: '800', fontSize: '13px' }}>{item.utilization}</td>
            <td style={{ fontSize: '11px', color: '#94A3B8' }}>{item.nextMaintenance}</td>
            <td style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button className="icon-btn">👁️</button>
                <button className="icon-btn">✎</button>
                <button className="icon-btn delete">🚫</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default FleetTable;