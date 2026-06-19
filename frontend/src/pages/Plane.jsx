import { useState } from 'react';

const POPULAR_FLIGHTS = [
  { from: 'DEL', fromCity: 'Delhi', to: 'BOM', toCity: 'Mumbai', duration: '2h 10m', price: 3500, airline: 'IndiGo', stops: 'Non-stop' },
  { from: 'BOM', fromCity: 'Mumbai', to: 'BLR', toCity: 'Bangalore', duration: '1h 45m', price: 2800, airline: 'Air India', stops: 'Non-stop' },
  { from: 'DEL', fromCity: 'Delhi', to: 'GOI', toCity: 'Goa', duration: '2h 30m', price: 4200, airline: 'SpiceJet', stops: 'Non-stop' },
  { from: 'BLR', fromCity: 'Bangalore', to: 'MAA', toCity: 'Chennai', duration: '1h 10m', price: 2200, airline: 'IndiGo', stops: 'Non-stop' },
  { from: 'DEL', fromCity: 'Delhi', to: 'CCU', toCity: 'Kolkata', duration: '2h 20m', price: 3800, airline: 'Vistara', stops: 'Non-stop' },
  { from: 'BOM', fromCity: 'Mumbai', to: 'HYD', toCity: 'Hyderabad', duration: '1h 30m', price: 2600, airline: 'IndiGo', stops: 'Non-stop' },
  { from: 'DEL', fromCity: 'Delhi', to: 'DXB', toCity: 'Dubai', duration: '3h 30m', price: 12000, airline: 'Emirates', stops: 'Non-stop' },
  { from: 'BOM', fromCity: 'Mumbai', to: 'LHR', toCity: 'London', duration: '9h 45m', price: 45000, airline: 'Air India', stops: 'Non-stop' },
];

const AIRLINES = ['All', 'IndiGo', 'Air India', 'SpiceJet', 'Vistara', 'Emirates'];

export default function Plane() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [airline, setAirline] = useState('All');
  const [tripType, setTripType] = useState('one-way');
  const [searched, setSearched] = useState(false);

  const results = POPULAR_FLIGHTS.filter(f => {
    const matchFrom = !from || f.fromCity.toLowerCase().includes(from.toLowerCase()) || f.from.toLowerCase().includes(from.toLowerCase());
    const matchTo = !to || f.toCity.toLowerCase().includes(to.toLowerCase()) || f.to.toLowerCase().includes(to.toLowerCase());
    const matchAirline = airline === 'All' || f.airline === airline;
    return matchFrom && matchTo && matchAirline;
  });

  return (
    <div className="page">
      <h1 style={{ marginBottom: '0.25rem' }}>✈️ Flight Search</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Find flights for your trip</p>

      {/* Trip type toggle */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        {['one-way', 'round-trip'].map(t => (
          <button key={t} className={`btn btn-sm${tripType === t ? ' btn-primary' : ' btn-outline'}`}
            onClick={() => setTripType(t)}>
            {t === 'one-way' ? '→ One Way' : '⇄ Round Trip'}
          </button>
        ))}
      </div>

      {/* Search form */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="transport-search-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>From (City or Code)</label>
            <input placeholder="e.g. Delhi / DEL" value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>To (City or Code)</label>
            <input placeholder="e.g. Mumbai / BOM" value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Departure Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Airline</label>
            <select value={airline} onChange={e => setAirline(e.target.value)}>
              {AIRLINES.map(a => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setSearched(true)}>
              🔍 Search Flights
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="wf-section-label">{searched ? `${results.length} Flights Found` : 'Popular Flights'}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {results.map((f, i) => (
          <div key={i} className="card transport-card">
            <div className="transport-card-main">
              <div className="transport-route">
                <div style={{ textAlign: 'center' }}>
                  <div className="transport-city">{f.from}</div>
                  <div className="text-xs text-muted">{f.fromCity}</div>
                </div>
                <span className="transport-arrow">✈️ ──→</span>
                <div style={{ textAlign: 'center' }}>
                  <div className="transport-city">{f.to}</div>
                  <div className="text-xs text-muted">{f.toCity}</div>
                </div>
              </div>
              <div className="transport-meta">
                <span className="badge badge-muted">⏱ {f.duration}</span>
                <span className="badge badge-muted">{f.stops}</span>
                <span className="badge badge-muted">🛫 {f.airline}</span>
              </div>
            </div>
            <div className="transport-card-right">
              <div className="transport-price">₹{f.price.toLocaleString()}</div>
              <a href="https://www.makemytrip.com/flights/" target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                Book →
              </a>
            </div>
          </div>
        ))}
        {results.length === 0 && (
          <div className="empty-state"><p>No flights found. Try different cities.</p></div>
        )}
      </div>

      {/* Quick links */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.75rem' }}>🔗 Book on Popular Platforms</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[['MakeMyTrip', 'https://www.makemytrip.com/flights/'], ['Skyscanner', 'https://www.skyscanner.co.in'], ['Cleartrip', 'https://www.cleartrip.com'], ['EaseMyTrip', 'https://www.easemytrip.com'], ['Google Flights', 'https://www.google.com/flights']].map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noreferrer" className="btn btn-outline">{name} ↗</a>
          ))}
        </div>
      </div>
    </div>
  );
}
