import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';

const INDIA_CITIES = [
  { city: 'Mumbai',   emoji: '🌆', tag: 'City of Dreams' },
  { city: 'Delhi',    emoji: '🕌', tag: 'Capital City' },
  { city: 'Goa',      emoji: '🏖️', tag: 'Beach Paradise' },
  { city: 'Jaipur',   emoji: '🏯', tag: 'Pink City' },
  { city: 'Kerala',   emoji: '🌴', tag: "God's Own Country" },
  { city: 'Varanasi', emoji: '🪔', tag: 'Spiritual Capital' },
  { city: 'Agra',     emoji: '🕌', tag: 'City of Taj' },
  { city: 'Manali',   emoji: '🏔️', tag: 'Hill Station' },
  { city: 'Mysore',   emoji: '👑', tag: 'City of Palaces' },
  { city: 'Hampi',    emoji: '🏚️', tag: 'Ancient Ruins' },
  { city: 'Darjeeling', emoji: '🍵', tag: 'Tea Capital' },
  { city: 'Alleppey', emoji: '🚣', tag: 'Venice of the East' },
];

const INDIA_ACTIVITIES = [
  { name: 'Taj Mahal Visit',       city: 'Agra',      emoji: '🕌', category: 'sightseeing' },
  { name: 'Goa Beach Hopping',     city: 'Goa',       emoji: '🏖️', category: 'outdoor' },
  { name: 'Kerala Backwaters',     city: 'Alleppey',  emoji: '🚣', category: 'outdoor' },
  { name: 'Jaipur Palace Tour',    city: 'Jaipur',    emoji: '🏯', category: 'culture' },
  { name: 'Delhi Street Food',     city: 'Delhi',     emoji: '🍜', category: 'food' },
  { name: 'Varanasi Ganga Aarti',  city: 'Varanasi',  emoji: '🪔', category: 'culture' },
  { name: 'Manali Snow Trek',      city: 'Manali',    emoji: '🏔️', category: 'adventure' },
  { name: 'Ranthambore Safari',    city: 'Sawai Madhopur', emoji: '🐯', category: 'adventure' },
];

export default function CitySearch() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [cities, setCities] = useState([]);
  const [trips, setTrips] = useState([]);
  const [addingTo, setAddingTo] = useState(null);

  useEffect(() => {
    api.get('/cities').then(setCities);
    api.get('/trips').then(setTrips);
  }, []);

  const [showIndia, setShowIndia] = useState(q.toLowerCase() === 'india');
  const isIndia = showIndia;

  const filtered = cities.filter(c =>
    !q || c.city.toLowerCase().includes(q.toLowerCase()) || c.country.toLowerCase().includes(q.toLowerCase())
  );

  async function addToTrip(city, tripId) {
    await api.post(`/trips/${tripId}/stops`, { city: city.city, country: city.country });
    setAddingTo(null);
  }

  return (
    <div className="wf-page">

      {/* ── India button at top ── */}
      <div style={{ marginBottom: '1rem' }}>
        <button
          className={`india-toggle-btn${showIndia ? ' india-toggle-btn-active' : ''}`}
          onClick={() => setShowIndia(v => !v)}
        >
          🇮🇳 India {showIndia ? '▲' : '▼'}
        </button>
      </div>

      {/* ── India section shown when toggled ── */}
      {isIndia && (
        <div className="india-section" style={{ marginBottom: '1.5rem' }}>
          <div className="india-section-header">
            <span className="india-flag">🇮🇳</span>
            <div>
              <h2 style={{ margin: 0 }}>Explore India</h2>
              <p className="text-muted text-sm">Top destinations across the country</p>
            </div>
          </div>

          <div className="india-cities-grid">
            {INDIA_CITIES.map(d => (
              <div key={d.city} className="india-city-card" onClick={() => nav(`/activities?city=${d.city}`)}>
                <div className="india-city-emoji">{d.emoji}</div>
                <div className="india-city-name">{d.city}</div>
                <div className="india-city-tag">{d.tag}</div>
              </div>
            ))}
          </div>

          <div className="wf-section-label" style={{ marginTop: '1.25rem' }}>🎯 Top Activities in India</div>
          <div className="india-activities-grid">
            {INDIA_ACTIVITIES.map(a => (
              <div key={a.name} className="india-act-card" onClick={() => nav(`/activities?city=${a.city}`)}>
                <span className="india-act-emoji">{a.emoji}</span>
                <div>
                  <div className="india-act-name">{a.name}</div>
                  <div className="text-muted text-xs">📍 {a.city}</div>
                </div>
                <span className="tag" style={{ marginLeft: 'auto' }}>{a.category}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="wf-cs-results-label">
        {isIndia ? 'Indian Cities' : 'Results'}
      </div>

      <div className="wf-cs-list">
        {filtered.map(city => (
          <div key={city.city} className="wf-cs-row">
            <div className="wf-cs-row-info">
              <span className="wf-cs-row-name">{city.city}</span>
              <span className="wf-cs-row-meta">{city.country} · {city.region}</span>
            </div>
            <div className="wf-cs-row-actions">
              <button className="wf-view-btn" onClick={() => nav(`/activities?city=${city.city}`)}>Activities</button>
              <button className="wf-view-btn" onClick={() => setAddingTo(city)}>+ Add to Trip</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && !isIndia && (
          <div className="wf-cs-row" style={{ justifyContent: 'center', color: 'var(--muted)' }}>
            No results found
          </div>
        )}
      </div>

      {/* Add to trip modal */}
      {addingTo && (
        <div className="modal-overlay" onClick={() => setAddingTo(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add {addingTo.city} to Trip</h3>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }} onClick={() => setAddingTo(null)}>✕</button>
            </div>
            {trips.length === 0 ? (
              <div>
                <p className="text-muted">No trips yet.</p>
                <button className="wf-fab-inline" style={{ marginTop: '1rem' }} onClick={() => nav('/trips/new')}>Create Trip</button>
              </div>
            ) : trips.map(t => (
              <div key={t.id} className="wf-cs-row" style={{ borderRadius: 8 }}>
                <span>{t.name}</span>
                <button className="wf-fab-inline" onClick={() => addToTrip(addingTo, t.id)}>Add</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
