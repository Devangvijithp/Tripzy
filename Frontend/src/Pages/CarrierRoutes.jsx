import React, { useState, useEffect } from 'react';
import CreateRouteModal from '../Components/Carrier/CreateRouteModal';

const CarrierRoutes = () => {
  const [filter, setFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const [routes, setRoutes] = useState([]);
  const [airportsMap, setAirportsMap] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const email = user?.email;
        if (!email) return;

        // fetch flights for this operator
        const fRes = await fetch(`http://localhost:5000/api/flights/operator/${encodeURIComponent(email)}`);
        const fData = await fRes.json();
        const flights = Array.isArray(fData) ? fData : (fData.data || []);

        // fetch airports to map codes -> names
        const aRes = await fetch('http://localhost:5000/api/airports/suggest?q=');
        const aData = await aRes.json();
        const amap = {};
        (Array.isArray(aData) ? aData : []).forEach(a => { amap[a.code] = a; });

        setAirportsMap(amap);

        // group flights into connected chains (multi-leg routes)
        const byFrom = {};
        const byId = {};
        flights.forEach(f => {
          byId[f._id] = f;
          byFrom[f.from] = byFrom[f.from] || [];
          byFrom[f.from].push(f);
        });

        const visited = new Set();
        const chains = [];

        for (const f of flights) {
          if (visited.has(f._id)) continue;
          // start a chain at this flight
          const chain = [f];
          visited.add(f._id);
          let cur = f;
          // extend forward while there's an unvisited flight whose from == cur.to
          while (byFrom[cur.to]) {
            const next = byFrom[cur.to].find(nf => !visited.has(nf._id));
            if (!next) break;
            chain.push(next);
            visited.add(next._id);
            cur = next;
          }
          chains.push(chain);
        }

        const mapped = chains.map(chain => {
          const first = chain[0];
          const last = chain[chain.length - 1];
          const code = `RT-${chain.map(c => c.from).join('-')}-${last.to}`;
          const path = chain.map(c => c.from).concat([last.to]);
          return {
            _id: first._id,
            code,
            path, // array of airport codes in order
            origin: first.from,
            originName: (amap[first.from] && amap[first.from].city) || '',
            destination: last.to,
            destinationName: (amap[last.to] && amap[last.to].city) || '',
            frequency: chain.length > 1 ? `${chain.length} legs` : new Date(first.departure).toLocaleString(),
            vehicle: chain.map(c => c.vehicleId || '-').join(', '),
            status: 'Active'
          };
        });

        setRoutes(mapped);
      } catch (err) {
        console.error('Error fetching routes or airports', err);
        setRoutes([]);
      }
    };

    fetchData();
  }, [filter, refresh]);

  const filteredRoutes = routes.filter((route) => {
    if (filter === 'all') return true;
    if (filter === 'active') return route.status === 'Active';
    if (filter === 'pending') return route.status === 'Pending';
    return true;
  });

  return (
    <>
      <header className="header-section">
        <div>
          <h1 className="welcome-title">Manage Routes</h1>
          <p style={{ color: '#64748B', marginTop: '8px' }}>
            Configure origins, destinations, and scheduling details for your fleet.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="btn-adjust">
            <span style={{ marginRight: '8px' }}>➕</span> Add Trip
          </button>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>Create Route</button>
          {showCreate && (
            <CreateRouteModal onClose={() => setShowCreate(false)} setRefresh={setRefresh} />
          )}
        </div>
      </header>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button
          className={filter === 'all' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('all')}
        >
          All Routes ({routes.length})
        </button>
        <button
          className={filter === 'active' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('active')}
        >
          Active ({routes.filter(r => r.status === 'Active').length})
        </button>
        <button
          className={filter === 'pending' ? 'btn-primary' : 'btn-adjust'}
          onClick={() => setFilter('pending')}
        >
          Pending Approval ({routes.filter(r => r.status === 'Pending').length})
        </button>
      </div>

      <div className="card-container">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: '#94A3B8', fontSize: '11px', fontWeight: '800', borderBottom: '1px solid #F1F5F9' }}>
              <th style={{ paddingBottom: '15px' }}>ROUTE CODE</th>
              <th style={{ paddingBottom: '15px' }}>PATH</th>
              <th style={{ paddingBottom: '15px' }}>FREQUENCY</th>
              <th style={{ paddingBottom: '15px', textAlign: 'right' }}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredRoutes.map((route) => (
              <tr key={route.code} style={{ borderBottom: '1px solid #F8FAFC' }}>
                <td style={{ padding: '20px 0' }}>
                  <div style={{ fontWeight: '800', fontSize: '13px', color: '#0F172A' }}>{route.code}</div>
                </td>
                <td>
                  <div style={{ fontWeight: '800', fontSize: '13px' }}>
                    {route.path && route.path.length ? route.path.join(' ➜ ') : `${route.origin} ➜ ${route.destination}`}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                    {route.originName} {route.path && route.path.length > 2 ? `→ ${route.destinationName}` : `– ${route.destinationName}`}
                  </div>
                </td>
                <td style={{ fontWeight: '800', fontSize: '13px' }}>{route.frequency}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn-manage">Manage</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default CarrierRoutes;
