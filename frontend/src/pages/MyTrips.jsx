import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function MyTrips() {
  const nav = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/trips').then(setTrips).finally(() => setLoading(false)); }, []);

  async function deleteTrip(id) {
    if (!confirm('Delete this trip?')) return;
    await api.delete(`/trips/${id}`);
    setTrips(ts => ts.filter(t => t.id !== id));
  }

  const now = new Date();
  const upcoming  = trips.filter(t => !t.end_date || new Date(t.end_date) >= now);
  const completed = trips.filter(t => t.end_date && new Date(t.end_date) < now);

  if (loading) return <div className="spinner" />;

  return (
    <div className="wf-page">
      <div className="wf-trips-header">
        <h1>User Trip Listing</h1>
        <button className="wf-fab-inline" onClick={() => nav('/trips/new')}>+ New Trip</button>
      </div>

      <div className="wf-section-label">Up-coming</div>
      {upcoming.length === 0
        ? <div className="wf-trip-row wf-trip-empty">No upcoming trips</div>
        : upcoming.map(t => <TripRow key={t.id} trip={t} nav={nav} onDelete={deleteTrip} />)}

      <div className="wf-section-label" style={{ marginTop: 16 }}>Completed</div>
      {completed.length === 0
        ? <div className="wf-trip-row wf-trip-empty">No completed trips</div>
        : completed.map(t => <TripRow key={t.id} trip={t} nav={nav} onDelete={deleteTrip} />)}
    </div>
  );
}

function TripRow({ trip, nav, onDelete }) {
  return (
    <div className="wf-trip-row">
      <div className="wf-trip-row-info" onClick={() => nav(`/trips/${trip.id}`)}>
        <div className="wf-trip-row-name">{trip.name}</div>
        <div className="wf-trip-row-meta">
          {trip.start_date && <span>📅 {trip.start_date}</span>}
          {trip.end_date && <span> → {trip.end_date}</span>}
          {trip.total_budget > 0 && <span> · 💰 ${trip.total_budget}</span>}
        </div>
        <div className="wf-trip-row-sub">Short Overview of the Trip</div>
      </div>
      <div className="wf-trip-row-actions">
        <button className="wf-view-btn" onClick={() => nav(`/trips/${trip.id}`)}>View</button>
        <button className="wf-view-btn" onClick={() => nav(`/trips/${trip.id}/builder`)}>Edit</button>
        <button className="wf-view-btn wf-btn-danger" onClick={() => onDelete(trip.id)}>Delete</button>
      </div>
    </div>
  );
}
