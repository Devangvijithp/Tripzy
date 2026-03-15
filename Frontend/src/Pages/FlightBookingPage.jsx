import { useState, useEffect } from 'react';

// Dynamic loader for jsPDF: try local package first, fall back to CDN runtime
async function getJsPDF() {
  // Browser-only loader: avoid any import('jspdf') so Vite won't try to pre-resolve it.
  if (typeof window === 'undefined') {
    throw new Error('jsPDF not available on server (SSR). Install "jspdf" if you need server-side PDF generation.');
  }
  if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
  await new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load jsPDF from CDN'));
    document.head.appendChild(s);
  });
  if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
  throw new Error('jsPDF not available');
}

function Toggle({ value, onToggle }) {
  return (
    <div onClick={onToggle} style={{ width: '40px', height: '22px', borderRadius: '11px', background: value ? '#111' : '#ddd', position: 'relative', cursor: 'pointer', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: '2px', left: value ? '20px' : '2px', width: '18px', height: '18px', borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
    </div>
  );
}

// Helper: basic validation and payment modal
function PaymentModal({ total, onClose, onPaid, processing }) {
  const [tab, setTab] = useState('upi');
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [err, setErr] = useState('');
  const [qrUrl, setQrUrl] = useState(null);
  const [loadingQr, setLoadingQr] = useState(false);

  function payUPI() {
    // Request server to generate merchant QR PNG with amount encoded
    (async () => {
      try {
        setErr('');
        setQrUrl(null);
        setLoadingQr(true);
        const resp = await fetch('http://localhost:5000/api/payments/upi-qr', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Tripzy', amount: (total || 0).toFixed(2), txn: 'Flight booking' })
        });
        if (!resp.ok) {
          const body = await resp.json().catch(() => ({}));
          throw new Error(body.error || 'QR generation failed');
        }
        const contentType = resp.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const body = await resp.json();
          if (body.qrUrl) {
            setQrUrl(body.qrUrl);
          } else {
            throw new Error(body.error || 'No qrUrl in response');
          }
        } else {
          const blob = await resp.blob();
          const url = URL.createObjectURL(blob);
          setQrUrl(url);
        }
      } catch (err) {
        console.error(err);
        setErr(err.message || 'Failed to get QR');
      } finally {
        setLoadingQr(false);
      }
    })();
  }

  function payCard() {
    // sanitize and validate card
    const name = (card.name || '').trim();
    const raw = (card.number || '').replace(/\D/g, '');
    const cvv = (card.cvv || '').trim();
    const expiry = (card.expiry || '').trim();
    if (!name) { setErr('Enter name on card'); return; }
    if (raw.length < 13 || raw.length > 19 || !luhnCheck(raw)) { setErr('Enter a valid card number'); return; }
    if (!/^\d{3,4}$/.test(cvv)) { setErr('Enter a valid CVV'); return; }
    if (!validExpiry(expiry)) { setErr('Enter a valid expiry (MM/YY)'); return; }
    setErr('');
    onPaid({ method: 'card', details: { name, number: raw, expiry, cvv } });
  }

  function sanitizeNumber(n) { return (n || '').replace(/\D/g, ''); }

  function luhnCheck(num) {
    if (!num) return false;
    let sum = 0; let alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let n = parseInt(num.charAt(i), 10);
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return sum % 10 === 0;
  }

  function validExpiry(exp) {
    // accept MM/YY or MM/YYYY
    const parts = (exp || '').split('/').map(s => s.trim());
    if (parts.length !== 2) return false;
    const mm = parseInt(parts[0], 10);
    let yy = parseInt(parts[1], 10);
    if (Number.isNaN(mm) || Number.isNaN(yy)) return false;
    if (yy < 100) yy += 2000;
    if (mm < 1 || mm > 12) return false;
    const now = new Date();
    const expDate = new Date(yy, mm - 1 + 1, 1); // first day of month after expiry
    return expDate > now;
  }

  function formatCardNumber(digits) {
    return digits.replace(/(.{4})/g, '$1 ').trim();
  }

  // Inline validation helpers used while typing
  const nameErr = card.name && card.name.trim() ? '' : 'Name is required';
  const digitsOnly = (card.number || '').replace(/\D/g, '');
  const numErr = digitsOnly.length === 0 ? 'Card number required' : (digitsOnly.length < 13 || digitsOnly.length > 19 || !luhnCheck(digitsOnly) ? 'Invalid card number' : '');
  const cvvErr = !/^\d{3,4}$/.test((card.cvv || '').trim()) ? 'Invalid CVV' : '';
  const expErr = !validExpiry(card.expiry) ? 'Invalid expiry' : '';
  const cardHasErrors = !!(nameErr || numErr || cvvErr || expErr);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
      <div style={{ width: 520, background: '#fff', borderRadius: 12, padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontWeight: 800 }}>Complete payment — ${Math.round(total)}</div>
          <button onClick={onClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18 }}>✕</button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button onClick={() => setTab('upi')} style={{ flex: 1, padding: 8, background: tab === 'upi' ? '#111' : '#f3f3f3', color: tab === 'upi' ? '#fff' : '#111', border: 'none', borderRadius: 8 }}>UPI</button>
          <button onClick={() => setTab('card')} style={{ flex: 1, padding: 8, background: tab === 'card' ? '#111' : '#f3f3f3', color: tab === 'card' ? '#fff' : '#111', border: 'none', borderRadius: 8 }}>Credit / Debit Card</button>
        </div>
        {tab === 'upi' ? (
          <div>
            <div style={{ fontSize: 13, marginBottom: 8 }}>Scan this QR with your UPI app to pay ₹{(total || 0).toFixed(2)}</div>
            {err && <div style={{ color: 'red', marginTop: 8 }}>{err}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button disabled={processing || loadingQr} onClick={payUPI} style={{ flex: 1, padding: 10, background: '#0f766e', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>{loadingQr ? 'Generating QR...' : 'Generate UPI QR'}</button>
            </div>
            {qrUrl && (
              <div style={{ marginTop: 12, textAlign: 'center' }}>
                <img src={qrUrl} alt="UPI QR" style={{ width: 220, height: 220, borderRadius: 8, border: '1px solid #eee' }} />
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <a href={qrUrl} download="upi-qr.png" style={{ flex: 1, padding: 10, background: '#eee', color: '#111', borderRadius: 8, textDecoration: 'none', textAlign: 'center' }}>Download QR</a>
                  <button onClick={() => onPaid({ method: 'upi', details: {} })} style={{ flex: 1, padding: 10, background: '#111', color: '#fff', border: 'none', borderRadius: 8 }}>I Paid — Continue</button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <label style={labelStyle}>Name on Card</label>
            <input style={inputStyle} value={card.name} onChange={e => setCard(c => ({ ...c, name: e.target.value }))} />
            {nameErr && <div style={{ color: '#d9534f', fontSize: 12, marginTop: 6 }}>{nameErr}</div>}
            <label style={labelStyle}>Card Number</label>
            <input inputMode="numeric" style={inputStyle} value={card.number} onChange={e => {
              const digits = (e.target.value || '').replace(/\D/g, '').slice(0, 19);
              setCard(c => ({ ...c, number: formatCardNumber(digits) }));
            }} placeholder="1234 5678 9012 3456" />
            {numErr && <div style={{ color: '#d9534f', fontSize: 12, marginTop: 6 }}>{numErr}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Expiry (MM/YY)</label>
                <input inputMode="numeric" style={inputStyle} value={card.expiry} onChange={e => {
                  const digits = (e.target.value || '').replace(/\D/g, '').slice(0,4);
                  let out = digits;
                  if (digits.length > 2) out = digits.slice(0,2) + '/' + digits.slice(2);
                  setCard(c => ({ ...c, expiry: out }));
                }} placeholder="MM/YY" />
                {expErr && <div style={{ color: '#d9534f', fontSize: 12, marginTop: 6 }}>{expErr}</div>}
              </div>
              <div style={{ width: 120 }}>
                <label style={labelStyle}>CVV</label>
                <input inputMode="numeric" style={inputStyle} value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: (e.target.value || '').replace(/\D/g, '').slice(0,4) }))} placeholder="123" />
                {cvvErr && <div style={{ color: '#d9534f', fontSize: 12, marginTop: 6 }}>{cvvErr}</div>}
              </div>
            </div>
            {err && <div style={{ color: 'red', marginTop: 8 }}>{err}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button disabled={processing || cardHasErrors} onClick={payCard} style={{ flex: 1, padding: 10, background: cardHasErrors ? '#888' : '#111', color: '#fff', border: 'none', borderRadius: 8, cursor: cardHasErrors ? 'not-allowed' : 'pointer' }}>{processing ? 'Processing...' : 'Pay with Card'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getEmoji(airport) {
  const emojis = {
    'HND': '🗾',
    'JFK': '🗽',
    'LAX': '🌴',
    'ORD': '🏙️',
  };
  return emojis[airport] || '🛫';
}

const inputStyle = { width: '100%', padding: '9px 13px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', marginBottom: '13px' };
const labelStyle = { fontSize: '11px', fontWeight: 600, color: '#555', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '5px', display: 'block' };

export default function FlightBookingPage({ navigate, flight, from, to, when, date, crew }) {
  const parsedFlight = flight ? JSON.parse(flight) : null;
  const whenVal = when || date || '';
  const numCrew = parseInt(crew) || 1;
  const [baggages, setBaggages] = useState(Array(numCrew).fill('minimalist'));

  const [carbon, setCarbon] = useState(false);
  // Controlled form state
  const [passengers, setPassengers] = useState(() => Array.from({ length: numCrew }, () => ({ firstName: '', lastName: '', dob: '', gender: '' })));
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [showPayment, setShowPayment] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [lastBooking, setLastBooking] = useState(null);

  // Keep passengers and baggages arrays in sync when `numCrew` changes
  useEffect(() => {
    setPassengers(prev => {
      if (prev.length === numCrew) return prev;
      return Array.from({ length: numCrew }, (_, i) => prev[i] ? prev[i] : { firstName: '', lastName: '', dob: '', gender: '' });
    });
    setBaggages(prev => {
      if (prev.length === numCrew) return prev;
      return Array.from({ length: numCrew }, (_, i) => (prev[i] !== undefined ? prev[i] : 'minimalist'));
    });
  }, [numCrew]);

  function validateForm() {
    const e = {};
    passengers.forEach((p, idx) => {
      if (!p.firstName) e[`p${idx}first`] = 'Required';
      if (!p.lastName) e[`p${idx}last`] = 'Required';
      if (!p.dob) e[`p${idx}dob`] = 'Required';
      if (!p.gender) e[`p${idx}gender`] = 'Required';
    });
    if (!contactEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactEmail)) e.contactEmail = 'Enter a valid email';
    if (!contactPhone || contactPhone.length < 6) e.contactPhone = 'Enter a valid phone';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function generateTicketPDF(booking) {
    (async () => {
      try {
        const jsPDFCtor = await getJsPDF();
        const doc = new jsPDFCtor();
        const title = 'Tripzy - Flight Ticket';
        doc.setFontSize(16);
        doc.text(title, 14, 20);
        doc.setFontSize(11);
        const flightTitle = booking.flight ? `${booking.flight.from} → ${booking.flight.to}` : `${booking.from} → ${booking.to}`;
        doc.text(`Route: ${flightTitle}`, 14, 36);
        doc.text(`Date: ${new Date(booking.when).toLocaleString()}`, 14, 44);
        doc.text(`Passengers: ${booking.passengers.length}`, 14, 52);
        booking.passengers.forEach((p, i) => {
          const y = 62 + i * 8;
          doc.text(`${i + 1}. ${p.firstName || ''} ${p.lastName || ''} — DOB: ${p.dob || ''}`, 14, y);
        });
        doc.text(`Total Paid: ₹${(booking.total || 0).toFixed(2)}`, 14, 62 + booking.passengers.length * 8 + 8);
        doc.text(`Payment method: ${booking.method}`, 14, 62 + booking.passengers.length * 8 + 18);
        const ref = booking.bookingId || (Math.random().toString(36).slice(2, 10).toUpperCase());
        doc.text(`Reference: ${ref}`, 14, 62 + booking.passengers.length * 8 + 28);

        // Generate QR image (external service) for booking reference and embed
        try {
          const qrData = `BKG:${ref}`;
          const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;
          const qrResp = await fetch(qrUrl);
          if (qrResp.ok) {
            const blob = await qrResp.blob();
            const reader = new FileReader();
            const dataUrl = await new Promise((resolve, reject) => {
              reader.onloadend = () => resolve(reader.result);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
            // place QR at right side
            doc.addImage(dataUrl, 'PNG', 140, 30, 48, 48);
          }
        } catch (err) {
          console.warn('QR embed failed', err);
        }

        doc.save('tripzy-ticket.pdf');
      } catch (err) {
        console.error('Ticket generation failed', err);
        alert('Failed to generate ticket');
      }
    })();
  }

  async function handleLockItIn() {
    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setShowPayment(true);
  }

  const BaggageOption = ({ id, title, sub, price, free, passengerIndex, selected }) => (
    <div onClick={() => setBaggages(prev => {
      const newBags = [...prev];
      newBags[passengerIndex] = id;
      return newBags;
    })} style={{ border: selected ? '2px solid #111' : '1.5px solid #ddd', borderRadius: '10px', padding: '14px', cursor: 'pointer', background: selected ? '#fafafa' : '#fff', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
      <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: selected ? '5px solid #111' : '2px solid #ccc', flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '14px' }}>{title}</div>
        <div style={{ fontSize: '12px', color: '#888' }}>{sub}</div>
      </div>
      <span style={{ fontWeight: 700, fontSize: '13px', color: free ? '#22c55e' : '#111' }}>{price}</span>
    </div>
  );

  const standardCount = baggages.filter(b => b === 'standard').length;
  const basePrice = parsedFlight ? parsedFlight.price * numCrew : 1058 * numCrew;
  const baggagePrice = standardCount * 58;
  const carbonPrice = carbon ? 12.50 * numCrew : 0;
  const total = basePrice + 170 + baggagePrice + carbonPrice;

  return (
    <div style={{ background: '#f5f5f5', minHeight: 'calc(100vh - 56px)', paddingBottom: '50px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px', padding: '28px 44px', maxWidth: '1200px', margin: '0 auto' }}>

        {/* Main form */}
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>Secure your spot to {parsedFlight ? parsedFlight.to : 'your destination'} {parsedFlight ? getEmoji(parsedFlight.to) : '🗺️'}</h1>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '22px' }}>Just a few deets and you're good to go. No cap. ({numCrew} passenger{numCrew > 1 ? 's' : ''})</p>

          {/* Passenger info */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px', marginBottom: '14px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>👤 Who's flying?</div>
            {Array.from({ length: numCrew }, (_, i) => {
              const p = passengers[i] || { firstName: '', lastName: '', dob: '', gender: '' };
              return (
                <div key={`passenger-${i}`} style={{ padding: '16px', borderBottom: i < numCrew - 1 ? '1px solid #f0f0f0' : 'none', marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Passenger {i + 1} *</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>First Name *</label>
                    <input style={inputStyle} value={p.firstName} onChange={e => {
                      const v = e.target.value; setPassengers(prev => { const copy = [...prev]; copy[i] = { ...(copy[i] || {}), firstName: v }; return copy; });
                    }} />
                    {errors[`p${i}first`] && <div style={{ color: 'red', fontSize: '12px' }}>{errors[`p${i}first`]}</div>}
                  </div>
                  <div>
                    <label style={labelStyle}>Last Name *</label>
                    <input style={inputStyle} value={p.lastName} onChange={e => {
                      const v = e.target.value; setPassengers(prev => { const copy = [...prev]; copy[i] = { ...(copy[i] || {}), lastName: v }; return copy; });
                    }} />
                    {errors[`p${i}last`] && <div style={{ color: 'red', fontSize: '12px' }}>{errors[`p${i}last`]}</div>}
                  </div>
                  <div>
                    <label style={labelStyle}>Date of Birth *</label>
                    <input type="date" style={inputStyle} value={p.dob} onChange={e => {
                      const v = e.target.value; setPassengers(prev => { const copy = [...prev]; copy[i] = { ...(copy[i] || {}), dob: v }; return copy; });
                    }} />
                    {errors[`p${i}dob`] && <div style={{ color: 'red', fontSize: '12px' }}>{errors[`p${i}dob`]}</div>}
                  </div>
                  <div>
                    <label style={labelStyle}>Gender *</label>
                    <select style={{ ...inputStyle, marginBottom: 0 }} value={p.gender} onChange={e => {
                      const v = e.target.value; setPassengers(prev => { const copy = [...prev]; copy[i] = { ...(copy[i] || {}), gender: v }; return copy; });
                    }}>
                      <option value="">Select *</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Non-binary</option>
                      <option>Prefer not to say</option>
                    </select>
                    {errors[`p${i}gender`] && <div style={{ color: 'red', fontSize: '12px' }}>{errors[`p${i}gender`]}</div>}
                  </div>
                </div>
                {i === 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                    <div>
                      <label style={labelStyle}>Email *</label>
                      <input style={inputStyle} type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
                      {errors.contactEmail && <div style={{ color: 'red', fontSize: '12px' }}>{errors.contactEmail}</div>}
                    </div>
                    <div>
                      <label style={labelStyle}>Phone *</label>
                      <input style={inputStyle} value={contactPhone} onChange={e => setContactPhone(e.target.value)} />
                      {errors.contactPhone && <div style={{ color: 'red', fontSize: '12px' }}>{errors.contactPhone}</div>}
                    </div>
                  </div>
                )}
              </div>
            );
            })}

          </div>


          {/* Baggage - SEPARATE DIV PER PASSENGER */}
          {Array.from({ length: numCrew }, (_, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px', marginBottom: '14px' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>🧳 Pack heavy? (Passenger {i + 1})</div>
              <BaggageOption 
                id="minimalist" 
                title="Minimalist (Carry-on only)" 
                sub="1 personal item + 1 carry-on bag" 
                price="Free" 
                free 
                passengerIndex={i}
                selected={baggages[i] === 'minimalist'}
              />
              <BaggageOption 
                id="standard" 
                title="Standard (1 Checked Bag)" 
                sub="Max 23kg / 50lbs" 
                price="+$58"
                passengerIndex={i}
                selected={baggages[i] === 'standard'}
              />
            </div>
          ))}

          {/* Vibe check */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>✨ Vibe Check</div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <span style={{ fontSize: '18px' }}>🌱</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>Offset Carbon Footprint</div>
                <div style={{ fontSize: '12px', color: '#888' }}>Help us plant some trees and make the trip guilt-free.</div>
              </div>
              <span style={{ fontWeight: 700, fontSize: '13px', marginRight: '8px' }}>$12.50 x{numCrew}</span>
              <Toggle value={carbon} onToggle={() => setCarbon(!carbon)} />
            </div>
          </div>
        </div>

        {/* Summary sidebar */}
        <div style={{ position: 'sticky', top: '70px', height: 'fit-content' }}>
          <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px' }}>
            <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '14px' }}>Trip Summary</div>
            <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>🔴 {parsedFlight ? parsedFlight.airline : 'Your Airline'}</div>
 
            {/* Outbound */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 0', borderBottom: '1px solid #f0f0f0', marginBottom: '10px' }}>
              <div><div style={{ fontSize: '20px', fontWeight: 800 }}>{parsedFlight ? parsedFlight.from : 'JFK'}</div><div style={{ fontSize: '10px', color: '#888' }}>{whenVal ? new Date(whenVal).toLocaleDateString('en-US', {month: 'short', day: 'numeric'}) : 'Date'} {parsedFlight ? parsedFlight.departure : '10:45'}</div></div>

              <div style={{ flex: 1, textAlign: 'center' }}> 
                <div style={{ fontSize: '10px', color: '#aaa' }}>{parsedFlight ? parsedFlight.duration : '13h 20m'}</div>
                <div style={{ borderTop: '1.5px solid #ddd', margin: '3px 8px' }} />
                <div style={{ fontSize: '10px', color: '#aaa' }}>Non-stop · Economy</div>
              </div>
              <div><div style={{ fontSize: '20px', fontWeight: 800 }}>{parsedFlight ? parsedFlight.to : 'HND'}</div><div style={{ fontSize: '10px', color: '#888' }}>{whenVal ? new Date(whenVal).toLocaleDateString('en-US', {month: 'short', day: 'numeric'}) : 'Date'} {parsedFlight ? parsedFlight.arrival : '14:05'}</div></div>


            </div>
 
            {[['Flight (x' + numCrew + ' Adult)', `$${(parsedFlight ? parsedFlight.price * numCrew : 1058).toLocaleString()}`], ['Taxes & Fees', '$170.00'], ['Baggage', standardCount > 0 ? `+$ ${(standardCount * 58).toLocaleString()}` : 'Free'], ['Carbon Offset', carbon ? '$12.50 x' + numCrew : 'Free']].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#555', marginBottom: '7px' }}>
                <span>{l}</span>
                <span style={{ fontWeight: 600, color: v === 'Free' ? '#22c55e' : '#111' }}>{v}</span>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800, marginTop: '10px', paddingTop: '10px', borderTop: '2px solid #111' }}>
              <span>Total</span><span>$${Math.round(total).toLocaleString()}</span>
            </div>

            <button onClick={() => handleLockItIn()} style={{ width: '100%', padding: '13px', background: '#111', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', marginTop: '14px' }}>
              Lock It In 🔒
            </button>
            <p style={{ fontSize: '11px', color: '#aaa', textAlign: 'center', marginTop: '6px' }}>By clicking, you agree to our Terms.</p>
          </div>
        </div>

        {showPayment && (
          <PaymentModal total={total} processing={paymentProcessing} onClose={() => setShowPayment(false)} onPaid={async (result) => {
            try {
              setPaymentProcessing(true);
              // Create booking on backend
              const bookingPayload = {
                method: result.method,
                amount: total,
                passengers,
                flightRef: parsedFlight ? parsedFlight.id : undefined,
                flight: parsedFlight,
                when: whenVal,
                from,
                to,
                baggage: baggages,
                contactEmail,
                contactPhone,
                status: 'Confirmed'
              };
              const resp = await fetch('http://localhost:5000/api/bookings', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bookingPayload)
              });
              const body = await resp.json().catch(() => ({}));
              if (!resp.ok || !body.bookingId) throw new Error(body.error || 'Failed to save booking');
              setPaymentProcessing(false);
              setShowPayment(false);
              const booking = {
                bookingId: body.bookingId,
                method: result.method,
                total: total,
                passengers,
                flight: parsedFlight,
                when: whenVal,
                from,
                to,
                baggage: baggages,
                contactEmail,
                contactPhone,
              };
              setLastBooking(booking);
              setBookingConfirmed(true);
              // notify other parts of the app (carrier dashboard) a booking was created
              try {
                window.dispatchEvent(new CustomEvent('booking:created', { detail: { bookingId: body.bookingId, flightRef: bookingPayload.flightRef } }));
              } catch (e) {
                // ignore in non-browser or older envs
              }
            } catch (err) {
              setPaymentProcessing(false);
              alert('Payment failed');
            }
          }} />
        )}

        {bookingConfirmed && lastBooking && (
          <div style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 9999 }}>
            <div style={{ background: '#fff', padding: 14, borderRadius: 10, boxShadow: '0 6px 18px rgba(0,0,0,0.08)', width: 320 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Booking Confirmed 🎉</div>
              <div style={{ fontSize: 13, color: '#666', marginBottom: 12 }}>Your payment was successful. Download your ticket below.</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => generateTicketPDF(lastBooking)} style={{ flex: 1, padding: 10, background: '#111', color: '#fff', border: 'none', borderRadius: 8 }}>Download Ticket</button>
                <button onClick={() => { setBookingConfirmed(false); navigate('AllBookings'); }} style={{ flex: 1, padding: 10, background: '#eee', color: '#111', border: 'none', borderRadius: 8 }}>Done</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

