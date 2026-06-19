import { useState } from 'react';

const VISA_DATA = [
  { country: 'Thailand',      flag: '🇹🇭', forIndian: 'Visa on Arrival', duration: '30 days', fee: '₹2,000', processing: 'Instant', notes: 'Valid passport + return ticket required' },
  { country: 'UAE (Dubai)',   flag: '🇦🇪', forIndian: 'Visa Required',   duration: '30 days', fee: '₹6,500', processing: '3-5 days', notes: 'Apply online via UAE ICA portal' },
  { country: 'Singapore',     flag: '🇸🇬', forIndian: 'Visa Required',   duration: '30 days', fee: '₹2,500', processing: '3-5 days', notes: 'Apply via Singapore embassy or agent' },
  { country: 'Malaysia',      flag: '🇲🇾', forIndian: 'Visa Free',       duration: '30 days', fee: 'Free',   processing: 'None',    notes: 'No visa needed for Indian passport holders' },
  { country: 'Indonesia/Bali',flag: '🇮🇩', forIndian: 'Visa on Arrival', duration: '30 days', fee: '₹2,500', processing: 'Instant', notes: 'Available at major airports' },
  { country: 'Nepal',         flag: '🇳🇵', forIndian: 'Visa Free',       duration: 'Unlimited', fee: 'Free', processing: 'None',   notes: 'No visa, no passport needed — Aadhaar works' },
  { country: 'Sri Lanka',     flag: '🇱🇰', forIndian: 'ETA Online',      duration: '30 days', fee: '₹2,500', processing: '1-2 days', notes: 'Apply at eta.gov.lk' },
  { country: 'Maldives',      flag: '🇲🇻', forIndian: 'Visa on Arrival', duration: '30 days', fee: 'Free',   processing: 'Instant', notes: 'Free visa on arrival for all nationalities' },
  { country: 'Bhutan',        flag: '🇧🇹', forIndian: 'Visa Free',       duration: 'Flexible', fee: 'Free',  processing: 'None',   notes: 'No visa needed, permit required' },
  { country: 'France',        flag: '🇫🇷', forIndian: 'Schengen Visa',   duration: '90 days', fee: '₹7,500', processing: '15 days', notes: 'Apply at VFS Global' },
  { country: 'UK',            flag: '🇬🇧', forIndian: 'Visa Required',   duration: '6 months', fee: '₹12,000', processing: '15 days', notes: 'Apply at UK Visas & Immigration' },
  { country: 'USA',           flag: '🇺🇸', forIndian: 'Visa Required',   duration: '10 years', fee: '₹14,000', processing: '30-60 days', notes: 'B1/B2 tourist visa, interview required' },
  { country: 'Australia',     flag: '🇦🇺', forIndian: 'Visa Required',   duration: '3-12 months', fee: '₹12,000', processing: '20-30 days', notes: 'Apply online via ImmiAccount' },
  { country: 'Japan',         flag: '🇯🇵', forIndian: 'Visa Required',   duration: '15-30 days', fee: '₹1,500', processing: '5-7 days', notes: 'Apply at Japan embassy/consulate' },
  { country: 'Canada',        flag: '🇨🇦', forIndian: 'Visa Required',   duration: '6 months', fee: '₹8,500', processing: '20-30 days', notes: 'Apply online via IRCC portal' },
];

const VISA_TYPES = ['All', 'Visa Free', 'Visa on Arrival', 'ETA Online', 'Visa Required', 'Schengen Visa'];
const TYPE_COLOR = {
  'Visa Free': '#22c55e', 'Visa on Arrival': '#f59e0b',
  'ETA Online': '#0ea5e9', 'Visa Required': '#ef4444', 'Schengen Visa': '#6366f1',
};

export default function Visa() {
  const [passport, setPassport] = useState('Indian');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const results = VISA_DATA.filter(v => {
    const matchType = filter === 'All' || v.forIndian === filter;
    const matchSearch = !search || v.country.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="page">
      <h1 style={{ marginBottom: '0.25rem' }}>🛂 Visa Information</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Check visa requirements for your destination</p>

      {/* Passport selector */}
      <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="form-group" style={{ marginBottom: 0, minWidth: 180 }}>
          <label>Your Passport</label>
          <select value={passport} onChange={e => setPassport(e.target.value)}>
            <option>Indian</option>
            <option>US</option>
            <option>UK</option>
            <option>Australian</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 180 }}>
          <label>Search Country</label>
          <input placeholder="e.g. Thailand" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Type filter chips */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {VISA_TYPES.map(t => (
          <button key={t}
            className={`act-city-chip${filter === t ? ' act-city-chip-active' : ''}`}
            style={filter === t ? {} : { borderColor: TYPE_COLOR[t] || 'var(--border)', color: TYPE_COLOR[t] || 'var(--muted)' }}
            onClick={() => setFilter(t)}>
            {t}
          </button>
        ))}
      </div>

      {/* Summary counts */}
      <div className="bp-summary-bar" style={{ marginBottom: '1.25rem' }}>
        {Object.entries(TYPE_COLOR).map(([type, color]) => {
          const count = VISA_DATA.filter(v => v.forIndian === type).length;
          return (
            <div key={type} className="bp-summary-item" style={{ cursor: 'pointer', borderColor: filter === type ? color : undefined }}
              onClick={() => setFilter(filter === type ? 'All' : type)}>
              <span style={{ color, fontSize: 11 }}>{type}</span>
              <strong style={{ color }}>{count}</strong>
            </div>
          );
        })}
      </div>

      {/* Results */}
      <p className="text-muted text-sm" style={{ marginBottom: '0.75rem' }}>{results.length} countries</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {results.map(v => (
          <div key={v.country} className="card visa-card">
            <div className="visa-card-left">
              <span className="visa-flag">{v.flag}</span>
              <div>
                <div className="visa-country">{v.country}</div>
                <div className="text-xs text-muted">{v.notes}</div>
              </div>
            </div>
            <div className="visa-card-right">
              <span className="visa-type-badge" style={{ background: TYPE_COLOR[v.forIndian] + '20', color: TYPE_COLOR[v.forIndian], border: `1px solid ${TYPE_COLOR[v.forIndian]}` }}>
                {v.forIndian}
              </span>
              <div className="visa-details">
                <span>⏱ {v.duration}</span>
                <span>💰 {v.fee}</span>
                <span>📋 {v.processing}</span>
              </div>
            </div>
          </div>
        ))}
        {results.length === 0 && <div className="empty-state"><p>No results found.</p></div>}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.75rem' }}>🔗 Official Visa Resources</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[['India e-Visa', 'https://indianvisaonline.gov.in'], ['VFS Global', 'https://www.vfsglobal.com'], ['IATA Travel Centre', 'https://www.iatatravelcentre.com'], ['Visa HQ', 'https://www.visahq.in']].map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noreferrer" className="btn btn-outline">{name} ↗</a>
          ))}
        </div>
      </div>
    </div>
  );
}
