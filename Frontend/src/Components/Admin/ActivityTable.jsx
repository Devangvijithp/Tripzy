import React from 'react';
import PropTypes from 'prop-types';

const ActivityTable = ({ data }) => {
  return (
    <div className="card-container">
      <div className="table-header">
        <h3 className="table-title">⚡ Recent Activity</h3>
        <button className="btn-adjust" style={{ padding: '8px 16px' }}>View All</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '1px solid #E2E8F0', color: '#94A3B8', fontSize: '12px' }}>
            <th style={{ paddingBottom: '15px' }}>USER</th>
            <th style={{ paddingBottom: '15px' }}>ROUTE / TYPE</th>
            <th style={{ paddingBottom: '15px' }}>AMOUNT</th>
            <th style={{ paddingBottom: '15px' }}>STATUS</th>
            <th style={{ paddingBottom: '15px' }}>ACTION</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
              <td style={{ padding: '15px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#E2E8F0' }}></div>
                  <div>
                    <div style={{ fontWeight: '800', fontSize: '14px' }}>{item.userName}</div>
                    <div style={{ fontSize: '10px', color: '#94A3B8' }}>ID: {item.userId}</div>
                  </div>
                </div>
              </td>
              <td style={{ fontSize: '14px', fontWeight: '700' }}>
                {item.route} <br />
                <span style={{ fontSize: '11px', fontWeight: '400', color: '#64748B' }}>{item.carrier}</span>
              </td>
              <td style={{ fontWeight: '800' }}>${item.amount}</td>
              <td>
                <span className={`badge-status status-${item.status.toLowerCase()}`}>
                  {item.status}
                </span>
              </td>
              <td><button style={{ border: 'none', background: 'none', cursor: 'pointer', fontWeight: '900' }}>⋮</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

ActivityTable.propTypes = {
  data: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
    userName: PropTypes.string.isRequired,
    userId: PropTypes.string.isRequired,
    route: PropTypes.string.isRequired,
    carrier: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    status: PropTypes.oneOf(['CONFIRMED', 'REFUND', 'PENDING']).isRequired
  })).isRequired
};

export default ActivityTable;