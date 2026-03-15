import { useState, useEffect } from 'react';
import axios from "axios";

const DESTINATIONS = [
  { name: 'Tokyo, Japan', emoji: '🗾', description: 'Modern city meets tradition', url: 'https://www.jnto.go.jp/eng/' },
  { name: 'Paris, France', emoji: '🇫🇷', description: 'The city of love & art', url: 'https://www.parisinfo.com/' },
  { name: 'New York, USA', emoji: '🗽', description: 'The city that never sleeps', url: 'https://www.nycgo.com/' },
  { name: 'London, UK', emoji: '🇬🇧', description: 'History & culture hub', url: 'https://www.visitlondon.com/' },
];

const FRIEND_ACTIVITY = [
  { name: 'Carlos M.', action: 'Booked Madrid →',  time: '5m ago'  },
  { name: 'Priya K.',  action: 'Booked Mumbai →', time: '20m ago' },
];

export default function HomePage({ navigate, params = {} }) {
 const [mode, setMode] = useState("Plane");
  const [from, setFrom] = useState('');
  const [to,   setTo]   = useState('');
  const [when, setWhen] = useState('');
  const [crew, setCrew] = useState('');
  const [date, setDate] = useState("");
  const [suggestionsFrom, setSuggestionsFrom] = useState([]);
 const [suggestionsTo, setSuggestionsTo] = useState([]);

 useEffect(() => {
  if (params.from) setFrom(params.from);
  if (params.to) setTo(params.to);
  if (params.when) setWhen(params.when);
  if (params.crew) setCrew(params.crew);
  if (params.mode) setMode(params.mode);
 }, [params]);

 const handleSearch = () => {
  if (!from.trim() || !to.trim()) {
    alert("Please fill in the From and To fields before searching.");
    return;
  }
  const airportRegex = /^\w{3} — .+$/;
  if (!airportRegex.test(from) || !airportRegex.test(to)) {
    alert("Please select valid airports from the suggestions for From and To fields.");
    return;
  }
  if (crew && (isNaN(crew) || parseInt(crew) > 10)) {
    alert("Crew must be a number between 1 and 10.");
    return;
  }
  const params = { from, to, when, crew, mode };
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(([key, value]) => value && value.trim() !== '')
  );
  navigate(mode === 'Train' ? 'train-search' : 'flight-search', filteredParams);
};

const heroText = {
  Plane: {
    line1: "CLEARED FOR",
    line2: "TAKEOFF",
    icon: "✈"
  },
  Train: {
    line1: "ALL ABOARD",
    line2: "HYPE TRAIN",
    icon: "🚂"
  },
  Bus: {
    line1: "HIT THE ROAD",
    line2: "ADVENTURE",
    icon: "🚌"
  }
};

const handleFromChange = async (e) => {
  const value = e.target.value;
  setFrom(value);

  if (value.length > 1) {
    const res = await axios.get(
      `http://localhost:5000/api/airports/suggest?q=${value}`
    );

    setSuggestionsFrom(res.data);
  } else {
    setSuggestionsFrom([]);
  }
};

const handleToChange = async (e) => {
  const value = e.target.value;
  setTo(value);

  if (value.length > 1) {
    const res = await axios.get(
      `http://localhost:5000/api/airports/suggest?q=${value}`
    );

    setSuggestionsTo(res.data);
  } else {
    setSuggestionsTo([]);
  }
};

  return (
    <div style={{ background: '#f5f5f5' }}>

      {/* ── Hero / Search ─────────────────────────────────── */}
      <div style={{ background: '#fff', padding: '50px 64px 44px', borderBottom: '1px solid #eee' }}>

        {/* Mode tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '28px' }}>
          {[['✈', 'Plane'], ['🚂', 'Train'], ['🚌', 'Bus']].map(([icon, label]) => (
            <button
              key={label}
              onClick={() => setMode(label)}
              style={{
                padding: '6px 16px', borderRadius: '20px',
                border: mode === label ? '1.5px solid #111' : '1.5px solid #ddd',
                background: mode === label ? '#111' : '#fff',
                color: mode === label ? '#fff' : '#555',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: '48px',
          fontWeight: 800,
          lineHeight: 1.1,
          marginBottom: '28px',
          color: '#111'
        }}>
  {heroText[mode].line1}
  <br />
  {heroText[mode].line2 === "HYPE TRAIN" ? (
    <>
      THE <span style={{ color: '#2563eb' }}>{heroText[mode].line2}</span> {heroText[mode].icon}
    </>
  ) : (
    <>
      <span style={{ color: '#2563eb' }}>{heroText[mode].line2}</span> {heroText[mode].icon}
    </>
  )}
</h1>

        {/* Search bar */}
        <div style={{ background: '#f8f8f8', border: '1.5px solid #e0e0e0', borderRadius: '14px', padding: '14px 20px', display: 'flex', alignItems: 'center', maxWidth: '760px' }}>
          {[['From', from, setFrom], ['To', to, setTo], ['When', when, setWhen], ['Crew', crew, setCrew]].map(([label, val, set], i) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              {i > 0 && <div style={{ width: '1px', height: '36px', background: '#ddd', marginRight: '16px' }} />}
                  <div style={{ 
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    paddingRight: '16px',
                    position: "relative"
                  }}>   
                 <span style={{ fontSize: '10px', color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
                <input
                  type={
                    label === "When"
                      ? "date"
                      : label === "Crew"
                      ? "number"
                      : "text"
                  }
                  min={label === "When" ? new Date().toISOString().split('T')[0] : label === "Crew" ? 1 : undefined}
                  max={label === "Crew" ? 10 : undefined}
                  value={val}
                  onChange={(e) => {
                    if (label === "From") {
                      handleFromChange(e);
                    } else if (label === "To") {
                      handleToChange(e);
                    } else {
                      set(e.target.value);
                    }
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#111',
                    outline: 'none',
                    padding: 0,
                    width: '100%',
                    cursor: label === "When" ? "pointer" : "text"
                  }}
                />
               {label === "From" && suggestionsFrom.length > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      background: "#fff",
                      borderRadius: "12px",
                      boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
                      marginTop: "6px",
                      zIndex: 100,
                      maxHeight: "250px",
                      overflowY: "auto",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {suggestionsFrom.map((s, i) => (
                      <div
                        key={i}
                        onClick={() => {
                          setFrom(`${s.code} — ${s.name}`);
                          setSuggestionsFrom([]);
                        }}
                        style={{
                          padding: "12px 16px",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          borderBottom: i !== suggestionsFrom.length - 1 ? "1px solid #f0f0f0" : "none",
                          transition: "background 0.2s",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "#f5f5f5"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "#fff"}
                      >
                        <span style={{ fontWeight: 700, fontSize: "14px" }}>{s.code} — {s.name}</span>
                        <span style={{ fontSize: "12px", color: "#666" }}>{s.city}, {s.country}</span>
                      </div>
                    ))}
                  </div>
                )}
               {label === "To" && suggestionsTo.length > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      background: "#fff",
                      borderRadius: "12px",
                      boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
                      marginTop: "6px",
                      zIndex: 100,
                      maxHeight: "250px",
                      overflowY: "auto",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {suggestionsTo.map((s, i) => (
                      <div
                        key={i}
                        onClick={() => {
                          setTo(`${s.code} — ${s.name}`);
                          setSuggestionsTo([]);
                        }}
                        style={{
                          padding: "12px 16px",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          borderBottom: i !== suggestionsTo.length - 1 ? "1px solid #f0f0f0" : "none",
                          transition: "background 0.2s",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "#f5f5f5"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "#fff"}
                      >
                        <span style={{ fontWeight: 700, fontSize: "14px" }}>{s.code} — {s.name}</span>
                        <span style={{ fontSize: "12px", color: "#666" }}>{s.city}, {s.country}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <button onClick={handleSearch} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '11px 22px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            FIND {mode.toUpperCase()}S →
          </button>
        </div>
      </div>

      {/* ── Learn More About Places ─────────────────────────────────── */}
      <div style={{ padding: '36px 64px' }}>
        <div style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px' }}>🌍 Learn More About Places</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
          {DESTINATIONS.map(d => (
            <a key={d.name} href={d.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', border: '1.5px solid #eee', cursor: 'pointer', transition: 'all 0.3s', height: '100%' }} onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)'} onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}>
                <div style={{ height: '110px', background: 'linear-gradient(135deg, #fef3c7, #fbbf24)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>
                  {d.emoji}
                </div>
                <div style={{ padding: '16px' }}>
                  <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px', color: '#111' }}>{d.name}</div>
                  <div style={{ fontSize: '13px', color: '#666', marginBottom: '12px' }}>{d.description}</div>
                  <div style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600 }}>Learn more →</div>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* ── Promo + Live Activity ──────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '32px' }}>

          {/* Promo */}
          <div style={{ background: '#2563eb', borderRadius: '14px', padding: '28px', color: '#fff' }}>
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', opacity: 0.7, marginBottom: '6px' }}>SUMMER STUDENT PASS</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '26px', fontWeight: 800, lineHeight: 1.2, marginBottom: '10px' }}>
              UNLIMITED TRAINS<br />FOR 3 MONTHS 🚃
            </div>
            <div style={{ fontSize: '13px', opacity: 0.8, marginBottom: '18px' }}>Get the ultimate Euro trip pass. Hop on, hop off. No hidden fees, just pure vibes.</div>
            <a href="https://www.youtube.com/watch?v=oHg5SJYRHA0" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: '#fff', color: '#2563eb', border: 'none', borderRadius: '8px', padding: '10px 20px', fontWeight: 700, fontSize: '13px', cursor: 'pointer', textDecoration: 'none' }}>
              GRAB PASS → $199
            </a>
          </div>

          {/* Quick Stats */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1.5px solid #eee', padding: '24px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>Why Choose Tripzy? 🚀</div>
            <div style={{ fontSize: '12px', color: '#888', marginBottom: '16px' }}>The easiest way to travel smarter.</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#2563eb' }}>2M+</div>
                <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>Travellers</div>
              </div>
              <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#2563eb' }}>50K+</div>
                <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>Routes</div>
              </div>
              <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#2563eb' }}>24/7</div>
                <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>Support</div>
              </div>
              <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#2563eb' }}>Best</div>
                <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>Prices</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer ────────────────────────────────────────── */}
      <div style={{ background: '#fff', borderTop: '1px solid #eee', padding: '36px 64px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '36px' }}>
        <div>
          <img src="/src/assets/logo.png" alt="Tripzy" style={{ height: '100px', marginBottom: '6px' }} />
          <div style={{ fontSize: '13px', color: '#888', lineHeight: 1.6 }}>
            The travel platform for the next generation.<br />
            We make booking flights, trains, and buses<br />
            as easy as ordering pizza. No cap.
          </div>
        </div>
        {[['COMPANY', ['About', 'Careers', 'Press', 'Merch']], ['SUPPORT', ['Help Center', 'Safety', 'Cancellation', 'Contact']], ['SOCIAL', ['Instagram', 'Twitter', 'TikTok']]].map(([heading, links]) => (
          <div key={heading}>
            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px', color: '#555' }}>{heading}</div>
            {links.map(l => <div key={l} style={{ fontSize: '13px', color: '#666', marginBottom: '6px', cursor: 'pointer' }}>{l}</div>)}
          </div>
        ))}
      </div>

    </div>
  );
}
