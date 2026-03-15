import React from 'react';

const ActionCard = ({ icon, title, desc, onClick, clickable }) => (
  <div
    className={`action-card${clickable ? ' clickable' : ''}`}
    onClick={typeof onClick === 'function' ? onClick : undefined}
    style={clickable ? { cursor: 'pointer' } : {}}
  >
    <div className="action-icon">{icon}</div>
    <div>
      <div style={{ fontWeight: '800', fontSize: '15px' }}>{title}</div>
      <div style={{ fontSize: '12px', color: '#64748B' }}>{desc}</div>
    </div>
  </div>
);

export default ActionCard;
