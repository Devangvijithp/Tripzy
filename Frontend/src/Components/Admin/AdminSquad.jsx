import React from 'react';
import PropTypes from 'prop-types';

const AdminSquad = ({ members }) => {
  return (
    <div className="card-container">
      <h3 className="table-title" style={{ marginBottom: '24px' }}>🛡️ Admin Squad</h3>
      {members.map((member) => (
        <div key={member.id} style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginBottom: '16px',
          padding: '12px',
          borderRadius: '16px',
          border: '1px solid #F1F5F9'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#000' }}></div>
             <div>
               <div style={{ fontWeight: '800', fontSize: '14px' }}>{member.name}</div>
               <div style={{ fontSize: '11px', color: '#64748B' }}>{member.email}</div>
             </div>
          </div>
          <span style={{ 
            fontSize: '10px', 
            fontWeight: '800', 
            backgroundColor: member.role === 'Super Admin' || member.role === 'Admin' ? '#F1F5F9' : 'transparent',
            padding: '4px 8px',
            borderRadius: '6px'
          }}>
            {member.role}
          </span>
        </div>
      ))}
    </div>
  );
};

AdminSquad.propTypes = {
  members: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string
  }))
};

export default AdminSquad;