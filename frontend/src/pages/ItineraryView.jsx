import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function ItineraryView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip] = useState(null);

  useEffect(() => { api.get(`/trips/${id}`).then(setTrip); }, [id]);

  if (!trip) return <div className="spinner" />;

  // Group activities by date across all stops
  const allActivities = trip.stops?.flatMap(stop =>
    (stop.activities || []).map(a => ({ ...a, stopCity: stop.city }))
  ) || [];

  const byDay = allActivities.reduce((acc, a) => {
    const key = a.date || 'Unscheduled';
    if (!acc[key]) acc[key] = [];
    acc[key].push(a);
    return acc;
  }, {});

  const days = Object.keys(byDay).sort();

  return (
    <div className="wf-page">
      <div className="wf-iv-header">
        <button className="wf-view-btn" onClick={() => nav('/trips')}>← My Trips</button>
        <div>
          <h1>{trip.name}</h1>
          <p className="text-muted">{trip.start_date} → {trip.end_date || 'Open'}</p>
        </div>
        <button className="wf-fab-inline" onClick={() => nav(`/trips/${id}/builder`)}>✏️ Edit</button>
      </div>

      {/* Itinerary table per stop */}
      {trip.stops?.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🗺️</div>
          <p>No itinerary yet. <button className="wf-fab-inline" onClick={() => nav(`/trips/${id}/builder`)}>Build it</button></p>
        </div>
      ) : trip.stops.map(stop => (
        <div key={stop.id} className="wf-iv-stop">
          <div className="wf-iv-stop-title">
            Itinerary for {stop.city}{stop.country ? `, ${stop.country}` : ''}
          </div>

          {/* Table header */}
          <div className="wf-iv-table">
            <div className="wf-iv-table-head">
              <span>Physical Location</span>
              <span>Details</span>
              <span>Expense</span>
            </div>

            {/* Group by day */}
            {(() => {
              const acts = stop.activities || [];
              const grouped = acts.reduce((acc, a) => {
                const k = a.date || 'Unscheduled';
                if (!acc[k]) acc[k] = [];
                acc[k].push(a);
                return acc;
              }, {});
              const dayKeys = Object.keys(grouped).sort();

              if (!dayKeys.length) return (
                <div className="wf-iv-empty-row">No activities added yet</div>
              );

              return dayKeys.map((day, di) => (
                <div key={day}>
                  <div className="wf-iv-day-label">Day {di + 1} — {day}</div>
                  {grouped[day].map(act => (
                    <div key={act.id} className="wf-iv-row">
                      <span className="wf-iv-location">{act.name}</span>
                      <span className="wf-iv-details">{act.description || act.category || '—'}</span>
                      <span className="wf-iv-expense">{act.cost > 0 ? `$${act.cost}` : '—'}</span>
                    </div>
                  ))}
                </div>
              ));
            })()}
          </div>
        </div>
      ))}
    </div>
  );
}
