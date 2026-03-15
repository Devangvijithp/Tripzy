import React, { useState, useEffect } from 'react';

const BookingModal = ({ booking, mode = 'view', onClose, onSave }) => {
  const [form, setForm] = useState({});

  useEffect(() => {
    setForm({
      contactEmail: booking?.contactEmail || '',
      contactPhone: booking?.contactPhone || '',
      status: booking?.status || '',
      amount: booking?.amount || 0
    });
  }, [booking]);

  if (!booking) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    if (onSave) onSave(booking.bookingId, form);
  };

  return (
    <div style={styles.backdrop} onMouseDown={onClose}>
      <div style={styles.modal} onMouseDown={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h3 style={{ margin: 0 }}>{mode === 'view' ? 'Booking Details' : 'Edit Booking'}</h3>
          <button onClick={onClose} style={styles.close}>✕</button>
        </div>

        <div style={styles.body}>
          <div style={styles.row}><strong>Booking ID:</strong> {booking.bookingId}</div>
          <div style={styles.row}><strong>Date:</strong> {booking.createdAt ? new Date(booking.createdAt).toLocaleString() : '—'}</div>
          <div style={styles.row}><strong>Route:</strong> {booking.from} → {booking.to}</div>
          <div style={styles.row}><strong>Departs:</strong> {booking.when || '—'}</div>
          <div style={styles.row}><strong>Passengers:</strong> {booking.passengers?.map(p => `${p.firstName} ${p.lastName}`).join(', ') || '—'}</div>

          <div style={styles.formRow}>
            <label style={styles.label}>Contact Email</label>
            {mode === 'view' ? (
              <div>{form.contactEmail}</div>
            ) : (
              <input name="contactEmail" value={form.contactEmail} onChange={handleChange} style={styles.input} />
            )}
          </div>

          <div style={styles.formRow}>
            <label style={styles.label}>Contact Phone</label>
            {mode === 'view' ? (
              <div>{form.contactPhone}</div>
            ) : (
              <input name="contactPhone" value={form.contactPhone} onChange={handleChange} style={styles.input} />
            )}
          </div>

          <div style={styles.formRow}>
            <label style={styles.label}>Status</label>
            {mode === 'view' ? (
              <div>{form.status}</div>
            ) : (
              <select name="status" value={form.status} onChange={handleChange} style={styles.input}>
                <option>Confirmed</option>
                <option>Pending</option>
                <option>Cancelled</option>
              </select>
            )}
          </div>

          <div style={styles.formRow}>
            <label style={styles.label}>Amount</label>
            {mode === 'view' ? (
              <div>${form.amount}</div>
            ) : (
              <input name="amount" value={form.amount} onChange={handleChange} style={styles.input} type="number" />
            )}
          </div>
        </div>

        <div style={styles.footer}>
          <button onClick={onClose} className="btn-adjust">Close</button>
          {mode === 'edit' && <button onClick={handleSave} className="btn-new-admin">Save</button>}
        </div>
      </div>
    </div>
  );
};

const styles = {
  backdrop: {
    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
  },
  modal: { width: '640px', background: '#fff', borderRadius: '8px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', overflow: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #F1F5F9' },
  close: { border: 'none', background: 'transparent', fontSize: '18px', cursor: 'pointer' },
  body: { padding: '16px 20px', maxHeight: '60vh', overflowY: 'auto' },
  row: { marginBottom: '8px' },
  formRow: { marginBottom: '12px', display: 'flex', flexDirection: 'column' },
  label: { fontSize: '12px', color: '#374151', marginBottom: '6px' },
  input: { padding: '8px 10px', borderRadius: '6px', border: '1px solid #E6E6E6' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '12px 20px', borderTop: '1px solid #F1F5F9' }
};

export default BookingModal;
