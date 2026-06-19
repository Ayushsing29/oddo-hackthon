import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

const MAPS_API_KEY = ''; // No longer needed — using OpenStreetMap

/* Load Google Maps script once */
function loadMapsScript() {
  if (window.google?.maps?.places) return Promise.resolve();
  if (document.getElementById('gm-script')) {
    return new Promise(res => { document.getElementById('gm-script').addEventListener('load', res); });
  }
  return Promise.reject(); // No key — skip
}

/* City autocomplete input using free Nominatim */
function CityPicker({ value, onChange }) {
  const [suggestions, setSuggestions] = useState([]);
  const [input, setInput] = useState(value || '');
  const timerRef = useRef(null);

  function handleInput(e) {
    const val = e.target.value;
    setInput(val);
    onChange({ city: val, country: '', lat: null, lng: null });
    clearTimeout(timerRef.current);
    if (val.length < 2) { setSuggestions([]); return; }
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5&featuretype=city`, { headers: { 'Accept-Language': 'en' } });
        const data = await res.json();
        setSuggestions(data);
      } catch { setSuggestions([]); }
    }, 400);
  }

  function pick(item) {
    const parts = item.display_name.split(', ');
    const city = parts[0];
    const country = parts[parts.length - 1];
    setInput(city);
    setSuggestions([]);
    onChange({ city, country, lat: parseFloat(item.lat), lng: parseFloat(item.lon) });
  }

  return (
    <div className="city-picker-wrap" style={{ position: 'relative' }}>
      <span className="city-picker-icon">📍</span>
      <input className="wf-input" placeholder="Search city / place…" value={input} onChange={handleInput} autoComplete="off" />
      {suggestions.length > 0 && (
        <div className="city-suggestions">
          {suggestions.map((s, i) => (
            <div key={i} className="city-suggestion-item" onClick={() => pick(s)}>
              📍 {s.display_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ItineraryBuilder() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip] = useState(null);
  const [sections, setSections] = useState([]);

  useEffect(() => {
    api.get(`/trips/${id}`).then(t => {
      setTrip(t);
      if (t.stops?.length) {
        setSections(t.stops.map(s => ({
          id: s.id,
          city: s.city,
          country: s.country || '',
          lat: null, lng: null,
          start_date: s.start_date || '',
          end_date: s.end_date || '',
          budget: '',
          activities: s.activities || [],
          saved: true
        })));
      } else {
        setSections([newSection()]);
      }
    });
  }, [id]);

  function newSection() {
    return { id: null, city: '', country: '', lat: null, lng: null, start_date: '', end_date: '', budget: '', activities: [], saved: false, _key: Date.now() };
  }

  function addSection() { setSections(s => [...s, newSection()]); }

  function updateSection(idx, field, val) {
    setSections(s => s.map((sec, i) => i === idx ? { ...sec, [field]: val } : sec));
  }

  function handleCityPick(idx, { city, country, lat, lng }) {
    setSections(s => s.map((sec, i) => i === idx ? { ...sec, city, country, lat, lng, saved: false } : sec));
  }

  async function saveSection(idx) {
    const sec = sections[idx];
    if (!sec.city) return;
    try {
      if (sec.id) {
        await api.put(`/stops/${sec.id}`, { city: sec.city, country: sec.country, start_date: sec.start_date, end_date: sec.end_date });
      } else {
        const stop = await api.post(`/trips/${id}/stops`, { city: sec.city, country: sec.country, start_date: sec.start_date, end_date: sec.end_date });
        setSections(s => s.map((sec2, i) => i === idx ? { ...sec2, id: stop.id, saved: true } : sec2));
        return;
      }
      setSections(s => s.map((sec2, i) => i === idx ? { ...sec2, saved: true } : sec2));
    } catch (e) { alert(e.message); }
  }

  async function removeSection(idx) {
    const sec = sections[idx];
    if (sec.id) await api.delete(`/stops/${sec.id}`);
    setSections(s => s.filter((_, i) => i !== idx));
  }

  if (!trip) return <div className="spinner" />;

  return (
    <div className="wf-page" style={{ maxWidth: 860 }}>
      {/* Header */}
      <div className="wf-ib-header">
        <button className="wf-view-btn" onClick={() => nav(`/trips/${id}`)}>← Back</button>
        <div>
          <h1>{trip.name}</h1>
          <p className="text-muted">{trip.start_date} → {trip.end_date || 'Open'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="wf-view-btn" onClick={() => nav(`/trips/${id}/budget`)}>💰 Budget</button>
          <button className="wf-view-btn" onClick={() => nav(`/trips/${id}/checklist`)}>✅ Checklist</button>
          <button className="wf-view-btn" onClick={() => nav(`/trips/${id}/notes`)}>📝 Notes</button>
        </div>
      </div>

      {/* Sections */}
      {sections.map((sec, idx) => (
        <div key={sec.id || sec._key} className="wf-ib-section">
          <div className="wf-ib-section-title">
            Section {idx + 1}:
            <button className="wf-ib-remove-btn" onClick={() => removeSection(idx)}>✕</button>
          </div>

          <div className="wf-ib-section-fields">
            {/* Google Maps city picker */}
            <CityPicker
              value={sec.city}
              onChange={(loc) => handleCityPick(idx, loc)}
            />
            <input className="wf-input" placeholder="Country (auto-filled)" value={sec.country}
              onChange={e => updateSection(idx, 'country', e.target.value)} />
          </div>

          {/* Map preview using free OpenStreetMap */}
          {sec.lat && sec.lng && (
            <div className="city-map-preview">
              <iframe
                title={`map-${idx}`}
                loading="lazy"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${sec.lng-0.05},${sec.lat-0.05},${sec.lng+0.05},${sec.lat+0.05}&layer=mapnik&marker=${sec.lat},${sec.lng}`}
              />
            </div>
          )}

          <p className="wf-ib-section-desc text-muted">
            All the necessary information about this section.<br />
            This can be anything like travel section, hotel or any other activity
          </p>

          <div className="wf-ib-section-bottom">
            <div className="wf-ib-date-range">
              <span>Date Range:</span>
              <input className="wf-input" type="date" value={sec.start_date}
                onChange={e => updateSection(idx, 'start_date', e.target.value)}
                style={{ width: 140 }} />
              <span>to</span>
              <input className="wf-input" type="date" value={sec.end_date}
                onChange={e => updateSection(idx, 'end_date', e.target.value)}
                style={{ width: 140 }} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input className="wf-input" type="number" placeholder="Budget of this section"
                value={sec.budget} onChange={e => updateSection(idx, 'budget', e.target.value)}
                style={{ width: 180 }} />
              <button className="wf-fab-inline" onClick={() => saveSection(idx)}>
                {sec.saved ? '✓ Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Add another Section */}
      <button className="wf-ib-add-section" onClick={addSection}>
        + Add another Section
      </button>
    </div>
  );
}
