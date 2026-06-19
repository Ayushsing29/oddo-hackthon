import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const REGIONAL = [
  { city: 'Paris',    emoji: '🗼', country: 'France' },
  { city: 'Tokyo',    emoji: '🗻', country: 'Japan' },
  { city: 'Bali',     emoji: '🌴', country: 'Indonesia' },
  { city: 'New York', emoji: '🗽', country: 'USA' },
  { city: 'Rome',     emoji: '🏛️', country: 'Italy' },
];

export default function Dashboard() {
  const nav = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/trips').then(setTrips).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="wf-page">
      <div className="wf-banner">
        <img src="/banner2.png" alt="Explore More. Worry Less." />
      </div>

      <div className="wf-section-label">🌍 Top Regional Selections</div>
      <div className="wf-regional-row">
        {REGIONAL.map(d => (
          <div key={d.city} className="wf-regional-card" onClick={() => nav(`/cities?q=${d.city}`)}>
            <div className="wf-regional-emoji">{d.emoji}</div>
            <div className="wf-regional-name">{d.city}</div>
          </div>
        ))}
      </div>

      <div className="wf-section-label">Previous Trips</div>
      {loading ? <div className="spinner" /> : (
        <div className="wf-trips-grid">
          {trips.length === 0 ? (
            <p className="text-muted" style={{ gridColumn: '1/-1', padding: '20px', textAlign: 'center' }}>No trips yet.</p>
          ) : trips.slice(0, 6).map(trip => (
            <div key={trip.id} className="wf-trip-card" onClick={() => nav(`/trips/${trip.id}`)}>
              <div className="wf-trip-cover">🌍</div>
              <div className="wf-trip-info">
                <div className="wf-trip-name">{trip.name}</div>
                <div className="wf-trip-date">{trip.start_date || 'No date'}</div>
              </div>
              <button className="wf-view-btn" onClick={e => { e.stopPropagation(); nav(`/trips/${trip.id}`); }}>View</button>
            </div>
          ))}
        </div>
      )}

      <button className="wf-fab" onClick={() => nav('/trips/new')}>+ Plan a trip</button>
    </div>
  );
}
