import React from 'react';
import PropTypes from 'prop-types';

const AdminTable = ({ admins, searchTerm, onEdit, onDelete }) => {
  // Filter admins based on searchTerm
  const filteredAdmins = admins.filter(admin =>
    admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <table className="admin-squad-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ textAlign: 'left', color: '#94A3B8', fontSize: '11px', fontWeight: '800', letterSpacing: '0.5px', borderBottom: '1px solid #F1F5F9' }}>
          <th style={{ padding: '0 0 20px 0' }}>MEMBER DETAILS</th>
          <th style={{ padding: '0 0 20px 0' }}>ROLE ACCESS</th>
          <th style={{ padding: '0 0 20px 0' }}>CURRENT STATUS</th>
          <th style={{ padding: '0 0 20px 0' }}>LAST ACTIVE</th>
          <th style={{ padding: '0 0 20px 0', textAlign: 'right' }}>ACTIONS</th>
        </tr>
      </thead>
      <tbody>
        {filteredAdmins.length > 0 ? (
          filteredAdmins.map((admin, index) => (
            <AdminRow
              key={admin._id || index}
              name={admin.name}
              email={admin.email}
              role={admin.role.toUpperCase()} // Assuming role is like 'admin', 'operator'
              status="ONLINE NOW" // Placeholder, need to add status to model
              lastActive="Just now" // Placeholder
              isSelf={false} // Placeholder
              onEdit={() => onEdit(admin)}
              onDelete={() => onDelete(admin._id)}
            />
          ))
        ) : (
          <tr>
            <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#94A3B8' }}>
              No admins found matching your search.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

const AdminRow = ({ name, email, role, status, lastActive, isSelf, onEdit, onDelete }) => (
  <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
    <td style={{ padding: '20px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#E2E8F0' }}></div>
        <div>
          <div style={{ fontWeight: '800', fontSize: '14px' }}>{name}</div>
          <div style={{ fontSize: '12px', color: '#94A3B8' }}>{email}</div>
        </div>
      </div>
    </td>
    <td>
      <span style={{ 
        fontSize: '10px', 
        fontWeight: '900', 
        padding: '6px 12px', 
        borderRadius: '8px',
        backgroundColor: role === 'ADMIN' ? '#0F172A' : '#F1F5F9',
        color: role === 'ADMIN' ? '#FFF' : '#64748B'
      }}>
        {role === 'ADMIN' && '👑 '}{role}
      </span>
    </td>
    <td>
      <span style={{ fontSize: '11px', fontWeight: '800', color: '#10B981', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981' }}></span>
        {status}
      </span>
    </td>
    <td style={{ fontSize: '13px', color: '#64748B' }}>{lastActive}</td>
    <td style={{ textAlign: 'right' }}>
      {isSelf ? (
        <span style={{ fontSize: '12px', fontWeight: '700', color: '#94A3B8', padding: '8px 16px', border: '1px solid #E2E8F0', borderRadius: '8px' }}>It's You</span>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
           <button className="icon-btn" onClick={onEdit}>✎</button>
           <button className="icon-btn delete" onClick={onDelete}>🗑</button>
        </div>
      )}
    </td>
  </tr>
);
export default AdminTable;

AdminTable.propTypes = {
  admins: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string.isRequired,  
    email: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    status: PropTypes.string,
    lastActive: PropTypes.string,
    isSelf: PropTypes.bool
  })).isRequired,
  searchTerm: PropTypes.string.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};