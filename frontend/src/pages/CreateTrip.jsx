import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const SUGGESTIONS = [
  { city: 'Paris', country: 'France', emoji: '🗼' },
  { city: 'Tokyo', country: 'Japan', emoji: '🗻' },
  { city: 'Bali', country: 'Indonesia', emoji: '🌴' },
  { city: 'New York', country: 'USA', emoji: '🗽' },
  { city: 'Rome', country: 'Italy', emoji: '🏛️' },
  { city: 'Bangkok', country: 'Thailand', emoji: '🛕' },
  { city: 'Dubai', country: 'UAE', emoji: '🏙️' },
  { city: 'Barcelona', country: 'Spain', emoji: '🎨' },
  { city: 'Sydney', country: 'Australia', emoji: '🦘' },
];

export default function CreateTrip() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', place: '', start_date: '', end_date: '', total_budget: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    if (!form.name) return setError('Trip name is required');
    setLoading(true);
    try {
      const trip = await api.post('/trips', {
        name: form.name,
        description: form.place ? `Trip to ${form.place}` : '',
        start_date: form.start_date,
        end_date: form.end_date,
        total_budget: Number(form.total_budget) || 0
      });
      nav(`/trips/${trip.id}/builder`);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="wf-page" style={{ maxWidth: 860 }}>
      <div className="wf-ct-card">
        <div className="wf-ct-title">Plan a new trip</div>

        <form onSubmit={submit} className="wf-ct-form">
          <div className="wf-ct-row">
            <label>Start Date:</label>
            <input className="wf-input" type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
          </div>
          <div className="wf-ct-row">
            <label>Trip Name:</label>
            <input className="wf-input" placeholder="e.g. Europe Summer 2025" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="wf-ct-row">
            <label>Select a Place:</label>
            <input className="wf-input" placeholder="e.g. Paris, France" value={form.place} onChange={e => set('place', e.target.value)} />
          </div>
          <div className="wf-ct-row">
            <label>Start Date:</label>
            <input className="wf-input" type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
          </div>
          <div className="wf-ct-row">
            <label>End Date:</label>
            <input className="wf-input" type="date" value={form.end_date} onChange={e => set('end_date', e.target.value)} />
          </div>
          <div className="wf-ct-row">
            <label>Budget ($):</label>
            <input className="wf-input" type="number" min="0" placeholder="0" value={form.total_budget} onChange={e => set('total_budget', e.target.value)} />
          </div>
          {error && <p className="wf-error">{error}</p>}
        </form>

        {/* Suggestions */}
        <div className="wf-ct-suggestions-label">Suggestion for Places to Visit / Activities to perform</div>
        <div className="wf-ct-suggestions">
          {SUGGESTIONS.map(s => (
            <div key={s.city} className="wf-ct-suggestion-card"
              onClick={() => set('place', `${s.city}, ${s.country}`)}>
              <div className="wf-ct-suggestion-emoji">{s.emoji}</div>
              <div className="wf-ct-suggestion-name">{s.city}</div>
              <div className="wf-ct-suggestion-country">{s.country}</div>
            </div>
          ))}
        </div>

        <div className="wf-ct-actions">
          <button className="wf-view-btn" onClick={() => nav(-1)}>Cancel</button>
          <button className="wf-fab-inline" onClick={submit} disabled={loading}>
            {loading ? 'Creating…' : 'Create Trip →'}
          </button>
        </div>
      </div>
    </div>
  );
}
