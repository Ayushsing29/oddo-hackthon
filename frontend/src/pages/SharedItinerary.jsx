import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const CAT_EMOJI = { sightseeing: '🏛️', food: '🍜', culture: '🎭', adventure: '🧗', outdoor: '🌳', shopping: '🛍️', transport: '🚌', accommodation: '🏨', other: '📌' };

export default function SharedItinerary() {
  const { token } = useParams();
  const nav = useNavigate();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/trips/share/${token}`)
      .then(r => r.json())
      .then(data => { if (data.error) setError(data.error); else setTrip(data); })
      .catch(() => setError('Failed to load itinerary'));
  }, [token]);

  function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function shareTwitter() {
    window.open(`https://twitter.com/intent/tweet?text=Check out my trip: ${trip.name}&url=${encodeURIComponent(window.location.href)}`);
  }

  async function copyTrip() {
    const token2 = localStorage.getItem('token');
    if (!token2) { nav('/login'); return; }
    const res = await fetch('/api/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token2}` },
      body: JSON.stringify({ name: `Copy of ${trip.name}`, description: trip.description, start_date: trip.start_date, end_date: trip.end_date })
    });
    const newTrip = await res.json();
    // Copy stops and activities
    for (const stop of trip.stops) {
      const sRes = await fetch(`/api/trips/${newTrip.id}/stops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token2}` },
        body: JSON.stringify({ city: stop.city, country: stop.country, start_date: stop.start_date, end_date: stop.end_date })
      });
      const newStop = await sRes.json();
      for (const act of stop.activities) {
        await fetch(`/api/stops/${newStop.id}/activities`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token2}` },
          body: JSON.stringify({ name: act.name, description: act.description, category: act.category, cost: act.cost, duration: act.duration, date: act.date, time: act.time })
        });
      }
    }
    nav(`/trips/${newTrip.id}/builder`);
  }

  if (error) return (
    <div className="page" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <div style={{ fontSize: '3rem' }}>🔒</div>
      <h2 style={{ marginTop: '1rem' }}>Itinerary not found</h2>
      <p className="text-muted">This itinerary may be private or the link is invalid.</p>
      <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => nav('/')}>Go Home</button>
    </div>
  );

  if (!trip) return <div className="spinner" />;

  const totalCost = trip.stops.flatMap(s => s.activities).reduce((s, a) => s + (a.cost || 0), 0);

  return (
    <div className="page">
      {/* Header */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.8rem', opacity: .8, marginBottom: '0.5rem' }}>✈️ Shared Itinerary</div>
        <h1 style={{ color: '#fff', marginBottom: '0.25rem' }}>{trip.name}</h1>
        {trip.description && <p style={{ opacity: .85, marginBottom: '0.75rem' }}>{trip.description}</p>}
        <p style={{ opacity: .8, fontSize: '0.9rem' }}>📅 {trip.start_date} → {trip.end_date || 'Open'} · {trip.stops.length} stops</p>
      </div>

      {/* Actions */}
      <div className="flex gap-1" style={{ marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={copyTrip}>📋 Copy This Trip</button>
        <button className="btn btn-outline" onClick={copyLink}>{copied ? '✅ Copied!' : '🔗 Copy Link'}</button>
        <button className="btn btn-outline" onClick={shareTwitter}>🐦 Share on Twitter</button>
      </div>

      {/* Summary */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        <div><div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{trip.stops.length}</div><div className="text-muted text-sm">Cities</div></div>
        <div><div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{trip.stops.flatMap(s => s.activities).length}</div><div className="text-muted text-sm">Activities</div></div>
        <div><div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--accent)' }}>${totalCost}</div><div className="text-muted text-sm">Est. Cost</div></div>
      </div>

      {/* Itinerary */}
      {trip.stops.map(stop => (
        <div key={stop.id} className="card" style={{ marginBottom: '1rem' }}>
          <h3 style={{ marginBottom: '0.25rem' }}>📍 {stop.city}{stop.country ? `, ${stop.country}` : ''}</h3>
          <p className="text-muted text-sm" style={{ marginBottom: '0.75rem' }}>{stop.start_date} → {stop.end_date || 'Open'}</p>
          <div className="stop-block">
            {stop.activities.length === 0 ? <p className="text-muted text-sm">No activities</p> :
              stop.activities.map(act => (
                <div key={act.id} className="activity-item">
                  <span className="activity-icon">{CAT_EMOJI[act.category] || '📌'}</span>
                  <div>
                    <strong>{act.name}</strong>
                    <div className="flex gap-1" style={{ marginTop: '0.2rem', flexWrap: 'wrap' }}>
                      {act.date && <span className="text-xs text-muted">📅 {act.date}</span>}
                      {act.time && <span className="text-xs text-muted">🕐 {act.time}</span>}
                      {act.cost > 0 && <span className="text-xs text-muted">💵 ${act.cost}</span>}
                      {act.duration > 0 && <span className="text-xs text-muted">⏱ {act.duration}min</span>}
                    </div>
                    {act.description && <p className="text-xs text-muted">{act.description}</p>}
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      ))}
    </div>
  );
}
