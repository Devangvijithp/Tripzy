import React, { useEffect, useState } from 'react';

const AdminTrash = () => {
  const [deletedUsers, setDeletedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeleted = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/admin/users?includeDeleted=true');
        const users = await response.json();
        const adminRoles = ['admin', 'operator', 'support'];
        const deleted = users.filter(user => user.isDeleted && adminRoles.includes(user.role));
        setDeletedUsers(deleted);
      } catch (error) {
        setDeletedUsers([]);
      }
      setLoading(false);
    };
    fetchDeleted();
  }, []);

  const handleRestore = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/users/${id}/restore`, { method: 'PUT' });
      if (response.ok) {
        setDeletedUsers(deletedUsers.filter(user => user._id !== id));
      }
    } catch (error) {}
  };

  return (
    <div className="card-container" style={{ margin: '40px auto', maxWidth: 800 }}>
      <h2 style={{ marginBottom: 24 }}>🗑️ Deleted Members</h2>
      {loading ? <div>Loading...</div> : (
        <table className="admin-squad-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: '#94A3B8', fontSize: '11px', fontWeight: '800', letterSpacing: '0.5px', borderBottom: '1px solid #F1F5F9' }}>
              <th>MEMBER DETAILS</th>
              <th>ROLE ACCESS</th>
              <th>CURRENT STATUS</th>
              <th>LAST ACTIVE</th>
              <th style={{ textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {deletedUsers.length > 0 ? deletedUsers.map(user => (
              <tr key={user._id} style={{ borderBottom: '1px solid #F8FAFC' }}>
                <td style={{ padding: '20px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#E2E8F0' }}></div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '14px' }}>{user.name}</div>
                      <div style={{ fontSize: '12px', color: '#94A3B8' }}>{user.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{ fontSize: '10px', fontWeight: '900', padding: '6px 12px', borderRadius: '8px', backgroundColor: '#F1F5F9', color: '#64748B' }}>
                    {user.role.toUpperCase()}
                  </span>
                </td>
                <td>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#DC2626' }}></span>
                    DELETED
                  </span>
                </td>
                <td style={{ fontSize: '13px', color: '#64748B' }}>N/A</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="icon-btn" onClick={() => handleRestore(user._id)} title="Restore">🔄</button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#94A3B8' }}>
                  No deleted members.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminTrash;
