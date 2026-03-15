import { useState } from 'react';

const CARS       = ['Car 1', 'Car 2 (Quiet Car 🤫)', 'Car 3 (Cafe ☕)', 'Car 4'];
const ROWS       = [1, 2, 3, 4, 5, 6, 7, 8];
const COLS       = ['A', 'B', null, 'C', 'D'];
const TAKEN      = ['1A', '1C', '2A', '2D', '3A', '3C', '5A', '5B', '6C', '7A', '7D', '8B'];
const TABLE_ROWS = [4, 5];

const PASSENGERS = [
  { name: 'Zendaya Coleman', role: 'Main Character' },
  { name: 'Hunter Schafer',  role: 'The Bestie'     },
];

function seatStyle(status) {
  const base = { width: '32px', height: '32px', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, cursor: 'pointer', border: '1.5px solid' };
  if (status === 'taken') return { ...base, background: '#f0f0f0', borderColor: '#e0e0e0', color: '#ccc', cursor: 'not-allowed' };
  if (status === 'yours') return { ...base, background: '#111',    borderColor: '#111',    color: '#fff' };
  return { ...base, background: '#fff', borderColor: '#ddd', color: '#666' };
}

export default function TrainSeatSelectionPage({ navigate }) {
  const [car,     setCar]     = useState('Car 2 (Quiet Car 🤫)');
  const [selPass, setSelPass] = useState(0);
  const [seats,   setSeats]   = useState({ 0: '4A', 1: '4B' });

  const getStatus = (row, col) => {
    const key = `${row}${col}`;
    if (TAKEN.includes(key))                return 'taken';
    if (Object.values(seats).includes(key)) return 'yours';
    return 'avail';
  };

  const handleClick = (row, col) => {
    const key = `${row}${col}`;
    if (TAKEN.includes(key)) return;
    setSeats(prev => ({ ...prev, [selPass]: key }));
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: 'calc(100vh - 56px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 290px', gap: '26px', padding: '26px 44px', maxWidth: '1050px', margin: '0 auto' }}>

        {/* ── Seat map ──────────────────────────────────── */}
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '24px', fontWeight: 800, marginBottom: '4px' }}>Pick your throne 👑</h1>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '16px' }}>Need a window for the aesthetic or an aisle for bathroom breaks? We got you.</p>

          {/* Car tabs */}
          <div style={{ display: 'flex', gap: '5px', marginBottom: '18px', flexWrap: 'wrap' }}>
            {CARS.map(c => (
              <button key={c} onClick={() => setCar(c)} style={{ padding: '6px 13px', borderRadius: '8px', border: '1.5px solid', borderColor: car === c ? '#111' : '#ddd', background: car === c ? '#111' : '#fff', color: car === c ? '#fff' : '#555', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                {c}
              </button>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: '14px', marginBottom: '14px' }}>
            {[['#fff', 'Available 🟡'], ['#111', 'Yours 🟢'], ['#f0f0f0', 'Taken ❌']].map(([c, l]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#555' }}>
                <div style={{ width: '13px', height: '13px', borderRadius: '3px', background: c, border: '1.5px solid #ddd' }} />
                {l}
              </div>
            ))}
          </div>

          {/* Cabin */}
          <div style={{ background: '#fff', borderRadius: '16px', border: '1.5px solid #eee', padding: '18px', maxWidth: '280px' }}>
            <div style={{ textAlign: 'center', fontSize: '10px', color: '#aaa', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '12px' }}>↑ FRONT OF TRAIN</div>

            {ROWS.map(row => (
              <div key={row}>
                {TABLE_ROWS.includes(row) && row === TABLE_ROWS[0] && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '6px', marginBottom: '5px', alignItems: 'center' }}>
                    <div style={{ background: '#f5f5f5', border: '1px solid #e0e0e0', borderRadius: '5px', padding: '3px 6px', fontSize: '9px', color: '#888', fontWeight: 600, textAlign: 'center' }}>TABLE</div>
                    <div style={{ width: '20px' }} />
                    <div style={{ background: '#f5f5f5', border: '1px solid #e0e0e0', borderRadius: '5px', padding: '3px 6px', fontSize: '9px', color: '#888', fontWeight: 600, textAlign: 'center' }}>TABLE</div>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '5px', justifyContent: 'center' }}>
                  {COLS.map((col, ci) =>
                    col === null ? (
                      <div key={ci} style={{ width: '24px', textAlign: 'center', fontSize: '11px', color: '#bbb' }}>{row}</div>
                    ) : (
                      <div key={ci} style={seatStyle(getStatus(row, col))} onClick={() => handleClick(row, col)} title={`${row}${col}`}>
                        {col}
                      </div>
                    )
                  )}
                </div>

                {TABLE_ROWS.includes(row) && row === TABLE_ROWS[1] && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '6px', marginBottom: '8px', alignItems: 'center' }}>
                    <div style={{ background: '#f5f5f5', border: '1px solid #e0e0e0', borderRadius: '5px', padding: '3px 6px', fontSize: '9px', color: '#888', fontWeight: 600, textAlign: 'center' }}>TABLE</div>
                    <div style={{ width: '20px' }} />
                    <div style={{ background: '#f5f5f5', border: '1px solid #e0e0e0', borderRadius: '5px', padding: '3px 6px', fontSize: '9px', color: '#888', fontWeight: 600, textAlign: 'center' }}>TABLE</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Sidebar ───────────────────────────────────── */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px', height: 'fit-content', position: 'sticky', top: '70px' }}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '14px' }}>Your Squad 👥</div>

          {PASSENGERS.map((p, i) => (
            <div key={i} onClick={() => setSelPass(i)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 13px', borderRadius: '8px', border: '1.5px solid', borderColor: selPass === i ? '#111' : '#eee', background: selPass === i ? '#fafafa' : '#fff', cursor: 'pointer', marginBottom: '7px' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{p.name}</div>
                <div style={{ fontSize: '11px', color: '#888' }}>{p.role}</div>
              </div>
              <div style={{ background: seats[i] ? '#111' : '#f0f0f0', color: seats[i] ? '#fff' : '#888', padding: '2px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 700 }}>
                {seats[i] || '—'}
              </div>
            </div>
          ))}

          <div style={{ borderTop: '1.5px solid #eee', margin: '14px 0', paddingTop: '12px' }}>
            {[['Tickets (2x)', '$178.00'], ['Quiet Car Upgrade', '+$10.00'], ['Table Seat Premium', '+$5.00']].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#555', marginBottom: '7px' }}>
                <span>{l}</span><span style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800, marginTop: '10px', paddingTop: '10px', borderTop: '2px solid #111' }}>
            <span>Total</span><span>$193.00</span>
          </div>

          <button onClick={() => navigate('home')} style={{ width: '100%', padding: '13px', background: '#111', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', marginTop: '14px' }}>
            Confirm Seats ✨
          </button>
          <p style={{ fontSize: '11px', color: '#aaa', textAlign: 'center', marginTop: '6px' }}>Next step: Secure the bag (Payment)</p>
        </div>

      </div>
    </div>
  );
}
