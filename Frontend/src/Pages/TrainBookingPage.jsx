import { useState } from 'react';

// Reusable toggle switch
function Toggle({ value, onToggle }) {
  return (
    <div onClick={onToggle} style={{ width: '40px', height: '22px', borderRadius: '11px', background: value ? '#111' : '#ddd', position: 'relative', cursor: 'pointer', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: '2px', left: value ? '20px' : '2px', width: '18px', height: '18px', borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
    </div>
  );
}

function ExtraRow({ icon, title, sub, value, onToggle }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 0', borderBottom: '1px solid #f5f5f5' }}>
      <span style={{ fontSize: '18px' }}>{icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '14px' }}>{title}</div>
        <div style={{ fontSize: '12px', color: '#888' }}>{sub}</div>
      </div>
      <Toggle value={value} onToggle={onToggle} />
    </div>
  );
}

const inputStyle = { width: '100%', padding: '9px 13px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', marginBottom: '12px' };
const labelStyle = { fontSize: '11px', fontWeight: 600, color: '#555', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '5px', display: 'block' };

export default function TrainBookingPage({ navigate }) {
  const [flexi,  setFlexi]  = useState(false);
  const [sms,    setSms]    = useState(true);
  const [carbon, setCarbon] = useState(true);

  return (
    <div style={{ background: '#f5f5f5', minHeight: 'calc(100vh - 56px)', paddingBottom: '50px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 310px', gap: '26px', padding: '26px 44px', maxWidth: '1200px', margin: '0 auto' }}>

        {/* ── Main ──────────────────────────────────────── */}
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>Review Your Journey ✨</h1>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '20px' }}>Tomorrow, Oct 26 · 2 Passengers</p>

          {/* Journey card */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px', marginBottom: '14px' }}>
            <div style={{ border: '1.5px solid #eee', borderRadius: '10px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ fontSize: '12px', color: '#888' }}>Outbound Train · Tomorrow, Oct 26 · 2 Passengers</div>
                <span style={{ background: '#22c55e', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px' }}>FASTEST & CHEAPEST</span>
              </div>
              <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>🚂 N.S. Regional</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px', fontWeight: 700 }}>08:15</span>
                <span style={{ fontSize: '12px', color: '#888' }}>Penn Station (NY)</span>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', color: '#aaa' }}>3h 25m</div>
                  <div style={{ borderTop: '1.5px solid #ddd', margin: '3px 12px' }} />
                  <div style={{ fontSize: '10px', color: '#aaa' }}>direct · WiFi</div>
                </div>
                <span style={{ fontSize: '20px', fontWeight: 700 }}>11:40</span>
                <span style={{ fontSize: '12px', color: '#888' }}>Union Station (DC)</span>
              </div>
            </div>
          </div>

          {/* Passengers */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px', marginBottom: '14px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>Who's going? 👥</div>

            {[
              { role: 'Main Character', defaults: ['Zendaya', 'Coleman', '01/01/1996', 'z@euphoria.com'] },
              { role: 'The Bestie',     defaults: ['',        '',        '',           '']               },
            ].map(({ role, defaults }, pi) => (
              <div key={role} style={{ marginBottom: pi === 0 ? '20px' : 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#555', marginBottom: '10px' }}>👤 Passenger {pi + 1} ({role})</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {[['First Name', defaults[0], 'e.g. Hunter'], ['Last Name', defaults[1], 'e.g. Schafer'], ['Date of Birth', defaults[2], 'MM/DD/YYYY'], ['Email (for receipts)', defaults[3], 'your@email.com']].map(([l, v, ph]) => (
                    <div key={l}>
                      <label style={labelStyle}>{l}</label>
                      <input style={inputStyle} defaultValue={v} placeholder={v ? undefined : ph} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Extras */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '10px' }}>Extras (Treat yo' self) 🎉</div>
            <ExtraRow icon="🌱" title="Carbon Offset (+$2.50)"   sub="Neutralize this trip's emissions. Mother Earth says thanks."      value={carbon} onToggle={() => setCarbon(!carbon)} />
            <ExtraRow icon="📱" title="SMS Updates (Free)"       sub="Get track numbers and delays straight to your texts."             value={sms}    onToggle={() => setSms(!sms)}       />
            <ExtraRow icon="🔄" title="Flexi-Cancel (+$15.00)"   sub="Commitment issues? Cancel up to 1hr before departure."           value={flexi}  onToggle={() => setFlexi(!flexi)}   />
          </div>
        </div>

        {/* ── Summary sidebar ───────────────────────────── */}
        <div style={{ position: 'sticky', top: '70px', height: 'fit-content' }}>
          <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '22px' }}>
            <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '14px' }}>The Damage 💚</div>
            {[['2x N.E. Regional Tickets', '$178.00'], ['Seat Selection', 'Included'], ['Carbon Offset', '$2.50'], ['Taxes & Fees', '$12.40']].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#555', marginBottom: '8px' }}>
                <span>{l}</span>
                <span style={{ fontWeight: 600, color: v === 'Included' ? '#22c55e' : '#111' }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800, marginTop: '10px', paddingTop: '10px', borderTop: '2px solid #111' }}>
              <span>Total</span><span>$192.90</span>
            </div>
            <button onClick={() => navigate('train-seat')} style={{ width: '100%', padding: '13px', background: '#111', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', marginTop: '14px' }}>
              Lock it In 🔒
            </button>
            <p style={{ fontSize: '11px', color: '#aaa', textAlign: 'center', marginTop: '6px' }}>By clicking, you agree to our Terms and Vibe Check Policy.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
