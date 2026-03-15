import { useState } from 'react';

const ROWS    = [10, 11, 12, 13, 14, 15, 16];
const COLS    = ['A', 'B', 'C', null, 'D', 'E', 'F'];
const TAKEN   = ['10C', '10E', '11B', '11F', '12D', '13C', '14B', '15E'];
const PREMIUM = ['10A', '10B', '10D', '10F', '11A', '11C', '11D', '11E'];

const PASSENGERS = [
  { name: 'Zendaya (You)',   role: 'Main Character' },
  { name: 'Hunter (Bestie)', role: 'The Bestie'     },
];

function seatStyle(status) {
  const base = { width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, cursor: 'pointer', border: '1.5px solid' };
  if (status === 'taken')   return { ...base, background: '#f0f0f0', borderColor: '#e0e0e0', color: '#ccc', cursor: 'not-allowed' };
  if (status === 'yours')   return { ...base, background: '#111',    borderColor: '#111',    color: '#fff' };
  if (status === 'premium') return { ...base, background: '#e8f0fe', borderColor: '#93c5fd', color: '#2563eb' };
  return { ...base, background: '#fff', borderColor: '#ddd', color: '#666' };
}

export default function SeatSelectionPage({ navigate }) {
  const [selPass, setSelPass] = useState(0);
  const [seats,   setSeats]   = useState({ 0: '14A', 1: null });

  const getStatus = (row, col) => {
    const key = `${row}${col}`;
    if (TAKEN.includes(key))                    return 'taken';
    if (Object.values(seats).includes(key))     return 'yours';
    if (PREMIUM.includes(key))                  return 'premium';
    return 'avail';
  };

  const handleClick = (row, col) => {
    const key = `${row}${col}`;
    if (TAKEN.includes(key)) return;
    setSeats(prev => ({ ...prev, [selPass]: key }));
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: 'calc(100vh - 56px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '26px', padding: '28px 44px', maxWidth: '1050px', margin: '0 auto' }}>

        {/* ── Seat map ──────────────────────────────────── */}
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '24px', fontWeight: 800, marginBottom: '4px' }}>Where we sitting? 🪑</h1>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '18px' }}>Got 24 · Outbound Flight</p>

          {/* Passenger tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
            {PASSENGERS.map((p, i) => (
              <button key={i} onClick={() => setSelPass(i)} style={{ padding: '7px 14px', borderRadius: '8px', border: '1.5px solid', borderColor: selPass === i ? '#111' : '#ddd', background: selPass === i ? '#111' : '#fff', color: selPass === i ? '#fff' : '#555', fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                👤 {p.name}
                <span style={{ background: selPass === i ? '#fff' : '#111', color: selPass === i ? '#111' : '#fff', borderRadius: '4px', padding: '1px 6px', fontSize: '10px', fontWeight: 700 }}>
                  {seats[i] || '—'}
                </span>
              </button>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: '14px', marginBottom: '14px', flexWrap: 'wrap' }}>
            {[['#fff', 'Available'], ['#e8f0fe', 'Premium (Big Stretch)'], ['#111', 'Your Seat'], ['#f0f0f0', 'Taken']].map(([c, l]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#555' }}>
                <div style={{ width: '13px', height: '13px', borderRadius: '3px', background: c, border: '1.5px solid #ddd' }} />
                {l}
              </div>
            ))}
          </div>

          {/* Cabin */}
          <div style={{ background: '#fff', borderRadius: '16px', border: '1.5px solid #eee', padding: '20px', maxWidth: '320px' }}>
            <div style={{ textAlign: 'center', fontSize: '16px', marginBottom: '4px' }}>↑</div>
            <div style={{ textAlign: 'center', fontSize: '10px', color: '#aaa', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '14px' }}>FRONT OF PLANE</div>

            {ROWS.map(row => (
              <div key={row}>
                {row === 10 && (
                  <div style={{ textAlign: 'center', fontSize: '10px', color: '#2563eb', fontWeight: 700, background: '#eff6ff', borderRadius: '5px', padding: '3px', marginBottom: '5px' }}>
                    ✨ EXTRA LEGROOM
                  </div>
                )}
                {row === 12 && (
                  <div style={{ height: '1px', background: '#eee', margin: '6px 0' }} />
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
              </div>
            ))}
          </div>
        </div>

        {/* ── Sidebar summary ───────────────────────────── */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px', height: 'fit-content', position: 'sticky', top: '70px' }}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>The Damage 💚</div>
          <div style={{ fontSize: '12px', color: '#888', marginBottom: '18px' }}>JFK → LAX · Oct 24 · Outbound Flight</div>

          {PASSENGERS.map((p, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
              <span style={{ color: '#555' }}>Passenger {i + 1} {i === 0 ? '(You)' : '(Bestie)'}</span>
              <span style={{ fontWeight: 600 }}>{seats[i] ? (i === 0 ? 'Included' : '—') : 'Selecting...'}</span>
            </div>
          ))}

          <div style={{ borderTop: '1.5px solid #eee', margin: '14px 0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Seat Extras</span><span>$0.00</span>
          </div>

          <button onClick={() => navigate('train-search')} style={{ width: '100%', padding: '13px', background: '#111', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}>
            Secure the bag 🔒
          </button>
          <p style={{ fontSize: '11px', color: '#aaa', textAlign: 'center', marginTop: '8px' }}>Window seat = main character energy</p>
        </div>

      </div>
    </div>
  );
}
