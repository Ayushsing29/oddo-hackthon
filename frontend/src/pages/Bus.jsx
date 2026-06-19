import { useState } from 'react';

const POPULAR_ROUTES = [
  { from: 'Delhi', to: 'Agra', duration: '3h', price: 250, operator: 'UPSRTC', type: 'AC Sleeper' },
  { from: 'Mumbai', to: 'Pune', duration: '3.5h', price: 300, operator: 'MSRTC', type: 'AC Semi-Sleeper' },
  { from: 'Bangalore', to: 'Mysore', duration: '3h', price: 200, operator: 'KSRTC', type: 'AC Seater' },
  { from: 'Chennai', to: 'Pondicherry', duration: '3h', price: 180, operator: 'TNSTC', type: 'Non-AC' },
  { from: 'Jaipur', to: 'Jodhpur', duration: '5h', price: 350, operator: 'RSRTC', type: 'AC Sleeper' },
  { from: 'Hyderabad', to: 'Vijayawada', duration: '5h', price: 400, operator: 'TSRTC', type: 'AC Sleeper' },
  { from: 'Delhi', to: 'Manali', duration: '14h', price: 900, operator: 'HRTC', type: 'Volvo AC' },
  { from: 'Mumbai', to: 'Goa', duration: '10h', price: 700, operator: 'KTC', type: 'AC Sleeper' },
];

const BUS_TYPES = ['All', 'AC Sleeper', 'AC Semi-Sleeper', 'AC Seater', 'Volvo AC', 'Non-AC'];

export default function Bus() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [busType, setBusType] = useState('All');
  const [searched, setSearched] = useState(false);

  const results = POPULAR_ROUTES.filter(r => {
    const matchFrom = !from || r.from.toLowerCase().includes(from.toLowerCase());
    const matchTo = !to || r.to.toLowerCase().includes(to.toLowerCase());
    const matchType = busType === 'All' || r.type === busType;
    return matchFrom && matchTo && matchType;
  });

  return (
    <div className="page">
      <h1 style={{ marginBottom: '0.25rem' }}>🚌 Bus Search</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Find bus routes across India</p>

      {/* Search form */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="transport-search-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>From</label>
            <input placeholder="e.g. Delhi" value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>To</label>
            <input placeholder="e.g. Agra" value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Bus Type</label>
            <select value={busType} onChange={e => setBusType(e.target.value)}>
              {BUS_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setSearched(true)}>
              🔍 Search Buses
            </button>
          </div>
        </div>
      </div>

      {/* Popular routes / results */}
      <div className="wf-section-label">{searched ? `${results.length} Buses Found` : 'Popular Routes'}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {results.map((r, i) => (
          <div key={i} className="card transport-card">
            <div className="transport-card-main">
              <div className="transport-route">
                <span className="transport-city">{r.from}</span>
                <span className="transport-arrow">🚌 ──→</span>
                <span className="transport-city">{r.to}</span>
              </div>
              <div className="transport-meta">
                <span className="badge badge-muted">⏱ {r.duration}</span>
                <span className="badge badge-muted">{r.type}</span>
                <span className="badge badge-muted">🏢 {r.operator}</span>
              </div>
            </div>
            <div className="transport-card-right">
              <div className="transport-price">₹{r.price}</div>
              <a href="https://www.redbus.in" target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                Book →
              </a>
            </div>
          </div>
        ))}
        {results.length === 0 && (
          <div className="empty-state"><p>No buses found. Try different cities.</p></div>
        )}
      </div>

      {/* Quick links */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.75rem' }}>🔗 Book on Popular Platforms</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[['RedBus', 'https://www.redbus.in'], ['AbhiBus', 'https://www.abhibus.com'], ['MakeMyTrip', 'https://www.makemytrip.com/bus-tickets/'], ['Paytm', 'https://tickets.paytm.com/bus']].map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noreferrer" className="btn btn-outline">{name} ↗</a>
          ))}
        </div>
      </div>
    </div>
  );
}
