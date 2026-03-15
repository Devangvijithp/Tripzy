import React, { useState, useEffect } from 'react';
import StatCard from '../Components/Admin/StatCard';
import AdminTable from '../Components/Admin/AdminTable';

const AdminSquad = () => {
  const [admins, setAdmins] = useState([]);
  const [deletedUsers, setDeletedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const [showTrashModal, setShowTrashModal] = useState(false);

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const query = showDeleted ? '?includeDeleted=true' : '';
        const response = await fetch(`http://localhost:5000/api/admin/users${query}`);
        const users = await response.json();
        // Filter users with admin roles
        const adminRoles = ['admin', 'operator', 'support'];
        const filteredUsers = users.filter(user => adminRoles.includes(user.role));
        if (showDeleted) {
          const active = filteredUsers.filter(user => !user.isDeleted);
          const deleted = filteredUsers.filter(user => user.isDeleted);
          setAdmins(active);
          setDeletedUsers(deleted);
        } else {
          setAdmins(filteredUsers);
          setDeletedUsers([]);
        }
      } catch (error) {
        console.error('Error fetching admins:', error);
      }
    };
    fetchAdmins();
  }, [showDeleted]);

  const handleInvite = () => {
    setShowInviteForm(true);
    setIsEditing(false);
    setName('');
    setEmail('');
    setPassword('');
    setRole('admin');
    setEditingId(null);
  };

  const handleSubmit = async () => {
    const adminData = isEditing ? { name, email, role } : { name, email, password, role };
    console.log('Sending adminData:', adminData);
    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `http://localhost:5000/api/admin/users/${editingId}` : 'http://localhost:5000/api/admin/users';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminData)
      });
      if (response.ok) {
        const result = await response.json();
        if (isEditing) {
          setAdmins(admins.map(admin => admin._id === editingId ? result.user : admin));
        } else {
          setAdmins([...admins, result.user]);
        }
        setName('');
        setEmail('');
        setPassword('');
        setRole('admin');
        setShowInviteForm(false);
        setIsEditing(false);
        setEditingId(null);
      } else {
        const errorData = await response.json();
        alert(`Error ${isEditing ? 'updating' : 'creating'} admin: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleEdit = (admin) => {
    setName(admin.name);
    setEmail(admin.email);
    setPassword(''); // Don't populate password for security
    setRole(admin.role);
    setIsEditing(true);
    setEditingId(admin._id);
    setShowInviteForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this admin?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/admin/users/${id}`, { method: 'DELETE' });
        if (response.ok) {
          setAdmins(admins.filter(admin => admin._id !== id));
        } else {
          alert('Error deleting admin');
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleRestore = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/users/${id}/restore`, { method: 'PUT' });
      if (response.ok) {
        const result = await response.json();
        setDeletedUsers(deletedUsers.filter(user => user._id !== id));
        setAdmins([...admins, result.user]);
      } else {
        alert('Error restoring user');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleOpenTrash = () => {
    setShowTrashModal(true);
  };

  const handleCloseTrash = () => {
    setShowTrashModal(false);
  };

  return (
    <>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">Team Members 🛡️</h1>
          <p style={{ color: '#64748B', marginTop: '8px' }}>Manage the team who runs the show.</p>
        </div>
        <button className="btn-new-admin" onClick={handleInvite}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{marginRight: '8px'}}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="17" y1="11" x2="23" y2="11"/></svg>
          Invite Members
        </button>
      </header>

      {/* Stats Summary Section */}
      <div className="stats-grid">
        <StatCard title="Total Members" value={admins.length.toString()} trend="+2 this month" />
        <StatCard title="Admins" value={admins.filter(admin => admin.role === 'admin').length.toString()} trend="— Unchanged" />
        <StatCard title="Active Now" value={admins.length.toString()} trend="High volume" />
        <StatCard title="Pending Invites" value="0" subtext="Awaiting response" />
      </div>

      {/* Overlay modal for add/edit member */}
      {showInviteForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            width: '400px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.15)'
          }}>
            <h3>{isEditing ? 'Edit Member' : 'Invite Members'}</h3>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
            />
            {!isEditing && (
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
              />
            )}
            <select
              value={role}
              onChange={(e) => {
                console.log('Selected role:', e.target.value);
                setRole(e.target.value);
              }}
              style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
            >
              <option value="admin">Admin</option>
              <option value="operator">Operator</option>
              <option value="support">Support</option>
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
              <button onClick={handleSubmit} style={{ padding: '8px 16px', background: '#0F172A', color: '#fff', border: 'none', borderRadius: '6px' }}>{isEditing ? 'Update' : 'Create'}</button>
              <button onClick={() => {
                setShowInviteForm(false);
                setIsEditing(false);
                setEditingId(null);
                setName('');
                setEmail('');
                setPassword('');
                setRole('admin');
              }} style={{ padding: '8px 16px', background: '#E2E8F0', color: '#0F172A', border: 'none', borderRadius: '6px' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Management Section */}
      <div className="card-container" style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
          <div className="search-wrapper" style={{ flex: 1 }}>
            <input 
              type="text" 
              placeholder="Search team by name or email..." 
              className="search-input"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn-adjust" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setShowDeleted(!showDeleted)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            {showDeleted ? 'Hide Deleted' : 'Show Deleted'}
          </button>
        </div>

        <AdminTable admins={admins} searchTerm={searchTerm} onEdit={handleEdit} onDelete={handleDelete} />

        {showDeleted && deletedUsers.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <h3 style={{ marginBottom: '16px' }}>🗑️ Deleted Members</h3>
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
                {deletedUsers.map((user) => (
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
                      <span style={{ 
                        fontSize: '10px', 
                        fontWeight: '900', 
                        padding: '6px 12px', 
                        borderRadius: '8px',
                        backgroundColor: '#F1F5F9',
                        color: '#64748B'
                      }}>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Trash Modal for deleted users */}
      {showTrashModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            width: '600px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h3>🗑️ Deleted Members</h3>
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
                {deletedUsers.length > 0 ? deletedUsers.map((user) => (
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
            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button onClick={handleCloseTrash} style={{ padding: '10px 20px' }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Trash button to open modal */}
      <div style={{ marginBottom: '24px', textAlign: 'right' }}>
        <button className="btn-adjust" onClick={handleOpenTrash} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span role="img" aria-label="trash">🗑️</span> Trash
        </button>
      </div>
    </>
  );
};

export default AdminSquad;