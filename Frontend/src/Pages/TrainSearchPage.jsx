import { useState } from 'react';

const TRAINS = [
  { name: 'N.S. Regional', badge: 'FASTEST & CHEAPEST', dep: '08:15', arr: '11:40', from: 'Penn Station (NY)', to: 'Union Station (DC)', dur: '3h 25m', stops: 'Direct',   price: '$89'  },
  { name: 'FasterExpress', badge: null, extras: ['Business', '1 Paid'], dep: '09:30', arr: '12:28', from: 'Penn Station (NY)', to: 'Union Station (DC)', dur: '2h 58m', stops: 'Direct', price: '$165' },
  { name: 'Keystone',      badge: null, extras: ['Quiet Car', 'Scenic'],   dep: '14:45', arr: '18:25', from: 'Penn Station (NY)', to: 'Union Station (DC)', dur: '3h 40m', stops: 'Direct', price: '$64'  },
  { name: 'Verander',      badge: null, extras: ['Early Bird', 'Cafe'],    dep: '06:05', arr: '09:55', from: 'Early Bird (NY)',   to: 'Union Station (DC)', dur: '3h 50m', stops: 'Direct', price: '$52'  },
];

const SIDEBAR_FILTERS = [
  { title: 'Stops',          opts: ['Direct (4)', '1 Stop (12)'] },
  { title: 'Departure Time', opts: ['Morning (06:00 – 11:59)', 'Afternoon (12:00 – 17:59)', 'Evening (18:00 – 23:59)'] },
  { title: 'Train Class',    opts: ['Standard / Coach', 'Business Class', 'First Class / Sleeper'] },
  { title: 'Amenities',      opts: ['WiFi Included', 'Power Outlets', 'Quiet Car'] },
];

export default function TrainSearchPage({ navigate, params = {} }) {
  const [filter, setFilter] = useState('Recommended');

  return (
    <div>
      {/* ── Search bar ────────────────────────────────────── */}
      <div style={{ background: '#fff', padding: '12px 24px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px' }}>
        <span style={{ fontWeight: 600 }}>{params.mode === 'Train' ? '🚂' : '✈'} {params.from || 'Penn Station'} → {params.to || 'Union Station'}</span>
        <span style={{ color: '#ccc' }}>|</span>
        <span style={{ color: '#888' }}>📅 {params.when || 'Tomorrow, Oct 26'}</span>
        <span style={{ color: '#ccc' }}>|</span>
        <span style={{ color: '#888' }}>👥 {params.crew || 2} Crew</span>
        <button onClick={() => navigate('home', params)} style={{ marginLeft: 'auto', background: 'none', border: '1.5px solid #ddd', borderRadius: '6px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
          ✏ Modify Search
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '230px 1fr', minHeight: 'calc(100vh - 100px)', background: '#f5f5f5' }}>

        {/* ── Sidebar ───────────────────────────────────── */}
        <div style={{ background: '#fff', borderRight: '1px solid #eee', padding: '18px' }}>
          {SIDEBAR_FILTERS.map(({ title, opts }) => (
            <div key={title} style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>{title}</div>
              {opts.map(o => (
                <div key={o} style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px', fontSize: '12px', color: '#555' }}>
                  <input type="checkbox" defaultChecked style={{ accentColor: '#2563eb' }} />
                  {o}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* ── Results ───────────────────────────────────── */}
        <div style={{ padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>4 Trains Found</div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['Recommended', 'Cheapest', 'Fastest', 'Earliest'].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{ padding: '5px 12px', borderRadius: '20px', border: filter === f ? '1.5px solid #111' : '1.5px solid #ddd', background: filter === f ? '#111' : '#fff', color: filter === f ? '#fff' : '#555', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {TRAINS.map((t, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #eee', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '10px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '9px', background: '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px' }}>🚂</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
                  {t.badge && <span style={{ background: '#22c55e', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '4px' }}>{t.badge}</span>}
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#555' }}>{t.name}</span>
                  {t.extras?.map(e => <span key={e} style={{ background: '#f0f0f0', color: '#555', fontSize: '10px', padding: '2px 7px', borderRadius: '20px' }}>{e}</span>)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '20px', fontWeight: 700 }}>{t.dep}</span>
                  <span style={{ fontSize: '12px', color: '#aaa' }}>{t.from}</span>
                  <div style={{ flex: 1, borderTop: '1.5px dashed #ddd' }} />
                  <span style={{ fontSize: '12px', color: '#888' }}>{t.dur} · {t.stops}</span>
                  <div style={{ flex: 1, borderTop: '1.5px dashed #ddd' }} />
                  <span style={{ fontSize: '20px', fontWeight: 700 }}>{t.arr}</span>
                  <span style={{ fontSize: '12px', color: '#aaa' }}>{t.to}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '22px', fontWeight: 800 }}>{t.price}</div>
                <button onClick={() => navigate('train-booking')} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', marginTop: '4px' }}>
                  Select
                </button>
              </div>
            </div>
          ))}

          {/* Social proof */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 16px', background: '#fafafa', border: '1.5px solid #e0e0e0', borderRadius: '10px', marginTop: '6px' }}>
            <span>👥</span>
            <span style={{ fontSize: '13px', color: '#555' }}>
              <strong>126 people</strong> booked this route in the last 24h. Don't miss out bestie 🎉
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
