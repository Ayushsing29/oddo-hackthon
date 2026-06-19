import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';

const CAT_EMOJI = { sightseeing: '🏛️', food: '🍜', culture: '🎭', adventure: '🧗', outdoor: '🌳', shopping: '🛍️', other: '📌' };
const CATEGORIES = ['', 'sightseeing', 'food', 'culture', 'adventure', 'outdoor', 'shopping'];

const INDIA_FEATURED = [
  { id: 'i1', name: 'Taj Mahal Visit',       city: 'Agra',      category: 'sightseeing', cost: 15,  duration: 180, description: 'Visit the iconic white marble mausoleum, a UNESCO World Heritage Site.', image: '🕌' },
  { id: 'i2', name: 'Goa Beach Hopping',     city: 'Goa',       category: 'outdoor',     cost: 0,   duration: 240, description: 'Explore Baga, Anjuna, Palolem and more stunning beaches.', image: '🏖️' },
  { id: 'i3', name: 'Kerala Backwaters',      city: 'Alleppey',  category: 'outdoor',     cost: 40,  duration: 480, description: 'Houseboat cruise through serene backwater canals.', image: '🚣' },
  { id: 'i4', name: 'Jaipur Palace Tour',     city: 'Jaipur',    category: 'culture',     cost: 10,  duration: 240, description: 'Explore Amber Fort, City Palace and Hawa Mahal.', image: '🏯' },
  { id: 'i5', name: 'Delhi Street Food',      city: 'Delhi',     category: 'food',        cost: 5,   duration: 120, description: 'Taste chaat, parathas and kebabs in Old Delhi lanes.', image: '🍜' },
  { id: 'i6', name: 'Varanasi Ganga Aarti',   city: 'Varanasi',  category: 'culture',     cost: 0,   duration: 90,  description: 'Witness the mesmerizing evening prayer ceremony on the Ganges.', image: '🪔' },
  { id: 'i7', name: 'Manali Snow Trek',       city: 'Manali',    category: 'adventure',   cost: 30,  duration: 360, description: 'Trek through snow-covered Himalayan trails.', image: '🏔️' },
  { id: 'i8', name: 'Mysore Palace Visit',    city: 'Mysore',    category: 'sightseeing', cost: 8,   duration: 150, description: 'Explore the grand Indo-Saracenic royal palace.', image: '👑' },
  { id: 'i9', name: 'Ranthambore Safari',     city: 'Sawai Madhopur', category: 'adventure', cost: 50, duration: 240, description: 'Jeep safari in search of Bengal tigers.', image: '🐯' },
  { id: 'i10', name: 'Hampi Ruins Tour',      city: 'Hampi',     category: 'culture',     cost: 5,   duration: 300, description: 'Explore the ancient Vijayanagara Empire ruins.', image: '🏚️' },
  { id: 'i11', name: 'Darjeeling Tea Garden', city: 'Darjeeling',category: 'outdoor',     cost: 10,  duration: 120, description: 'Walk through lush tea estates with Himalayan views.', image: '🍵' },
  { id: 'i12', name: 'Mumbai Dharavi Tour',   city: 'Mumbai',    category: 'culture',     cost: 20,  duration: 180, description: "Guided walk through Asia's largest urban township.", image: '🌆' },
];

export default function ActivitySearch() {
  const [params] = useSearchParams();
  const [activities, setActivities] = useState([]);
  const [cities, setCities] = useState([]);
  const [trips, setTrips] = useState([]);
  const [city, setCity] = useState(params.get('city') || '');
  const [category, setCategory] = useState('');
  const [maxCost, setMaxCost] = useState('');
  const [addingAct, setAddingAct] = useState(null);
  const [stops, setStops] = useState([]);

  useEffect(() => {
    api.get('/activities').then(setActivities);
    api.get('/cities').then(setCities);
    api.get('/trips').then(setTrips);
  }, []);

  const filtered = activities.filter(a => {
    const matchCity = !city || a.city.toLowerCase().includes(city.toLowerCase());
    const matchCat = !category || a.category === category;
    const matchCost = !maxCost || a.cost <= Number(maxCost);
    return matchCity && matchCat && matchCost;
  });

  // Combine backend cities + India cities not already in list
  const indiaCities = [
    { city: 'Mumbai', country: 'India', emoji: '🌆' },
    { city: 'Delhi',  country: 'India', emoji: '🕌' },
    { city: 'Goa',    country: 'India', emoji: '🏖️' },
    { city: 'Jaipur', country: 'India', emoji: '🏯' },
    { city: 'Kerala', country: 'India', emoji: '🌴' },
    { city: 'Agra',   country: 'India', emoji: '🕌' },
  ];

  const cityEmoji = { Paris: '🗼', Tokyo: '🗻', 'New York': '🗽', London: '💂', Rome: '🏛️', Barcelona: '🎨', Bangkok: '🛕', Dubai: '🏙️', Sydney: '🦘', Amsterdam: '🌷', Singapore: '🦁', Istanbul: '🕌', Prague: '🏰', Bali: '🌴', Lisbon: '🐓', Vienna: '🎻', Seoul: '🏯', 'Mexico City': '🌮', Cairo: '🐪', Mumbai: '🌆' };

  async function loadStops(tripId) {
    const trip = await api.get(`/trips/${tripId}`);
    setStops(trip.stops);
  }

  async function addToStop(act, stopId) {
    await api.post(`/stops/${stopId}/activities`, {
      name: act.name, description: act.description, category: act.category, cost: act.cost, duration: act.duration
    });
    setAddingAct(null);
    alert(`"${act.name}" added!`);
  }

  const showIndia = !city && !category;
  const allActivities = city || category || maxCost
    ? filtered
    : [...INDIA_FEATURED, ...filtered];

  return (
    <div className="page">
      <h1 style={{ marginBottom: '0.5rem' }}>🎯 Activities</h1>
      <p className="text-muted" style={{ marginBottom: '1rem' }}>Browse by city or search activities</p>

      {/* ── City chips ── */}
      <div className="act-city-row">
        <button className={`act-city-chip${!city ? ' act-city-chip-active' : ''}`} onClick={() => setCity('')}>
          🌍 All
        </button>
        {/* India cities first */}
        {indiaCities.map(c => (
          <button key={c.city}
            className={`act-city-chip${city === c.city ? ' act-city-chip-active' : ''}`}
            onClick={() => setCity(city === c.city ? '' : c.city)}>
            {c.emoji} {c.city}
          </button>
        ))}
        {/* Other cities from backend */}
        {cities.filter(c => c.country !== 'India').map(c => (
          <button key={c.city}
            className={`act-city-chip${city === c.city ? ' act-city-chip-active' : ''}`}
            onClick={() => setCity(city === c.city ? '' : c.city)}>
            {cityEmoji[c.city] || '📍'} {c.city}
          </button>
        ))}
      </div>

      {/* ── Category + cost filters ── */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: 'auto' }}>
          <option value="">All Categories</option>
          {CATEGORIES.filter(Boolean).map(c => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
        </select>
        <input type="number" min="0" placeholder="Max cost ($)" value={maxCost}
          onChange={e => setMaxCost(e.target.value)} style={{ width: 130 }} />
        {(city || category || maxCost) && (
          <button className="btn btn-outline btn-sm" onClick={() => { setCity(''); setCategory(''); setMaxCost(''); }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* ── India featured header ── */}
      {showIndia && (
        <div className="india-section" style={{ marginBottom: '1.5rem' }}>
          <div className="india-section-header">
            <span className="india-flag">🇮🇳</span>
            <div>
              <h2 style={{ margin: 0 }}>Top Activities in India</h2>
              <p className="text-muted text-sm">Handpicked experiences — click a city above to filter</p>
            </div>
          </div>
          <div className="grid-2">
            {INDIA_FEATURED.map(act => (
              <div key={act.id} className="card india-act-featured">
                <div className="flex gap-1 items-center" style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '2rem' }}>{act.image}</span>
                  <div>
                    <h3>{act.name}</h3>
                    <p className="text-muted text-sm">📍 {act.city}</p>
                  </div>
                </div>
                <p className="text-sm" style={{ marginBottom: '0.75rem', color: 'var(--muted)' }}>{act.description}</p>
                <div className="flex gap-1" style={{ marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="tag">{CAT_EMOJI[act.category]} {act.category}</span>
                  <span className="badge badge-muted">{act.cost === 0 ? 'Free' : `$${act.cost}`}</span>
                  {act.duration && <span className="badge badge-muted">⏱ {act.duration}min</span>}
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setAddingAct(act)}>+ Add to Trip</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Filtered results ── */}
      {(city || category || maxCost) && (
        <>
          <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>
            {filtered.length} activit{filtered.length !== 1 ? 'ies' : 'y'}{city ? ` in ${city}` : ''}
          </p>
          {filtered.length === 0 ? (
            <div className="empty-state"><p>No activities found. Try a different city or filter.</p></div>
          ) : (
            <div className="grid-2">
              {filtered.map(act => (
                <div key={act.id} className="card">
                  <div className="flex gap-1 items-center" style={{ marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '2rem' }}>{act.image || CAT_EMOJI[act.category] || '📌'}</span>
                    <div>
                      <h3>{act.name}</h3>
                      <p className="text-muted text-sm">📍 {act.city}</p>
                    </div>
                  </div>
                  <p className="text-sm" style={{ marginBottom: '0.75rem', color: 'var(--muted)' }}>{act.description}</p>
                  <div className="flex gap-1" style={{ marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                    <span className="tag">{CAT_EMOJI[act.category]} {act.category}</span>
                    <span className="badge badge-muted">{act.cost === 0 ? 'Free' : `$${act.cost}`}</span>
                    {act.duration && <span className="badge badge-muted">⏱ {act.duration}min</span>}
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => setAddingAct(act)}>+ Add to Trip</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Add to trip modal */}
      {addingAct && (
        <div className="modal-overlay" onClick={() => setAddingAct(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add "{addingAct.name}"</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setAddingAct(null)}>✕</button>
            </div>
            <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>Select a trip and stop:</p>
            {trips.map(t => (
              <div key={t.id} style={{ marginBottom: '0.75rem' }}>
                <div style={{ fontWeight: 600, marginBottom: '0.4rem' }}>{t.name}</div>
                <div style={{ paddingLeft: '1rem' }}>
                  {stops.filter(s => s.trip_id === t.id).length === 0
                    ? <button className="btn btn-outline btn-sm" onClick={() => loadStops(t.id)}>Load stops</button>
                    : stops.filter(s => s.trip_id === t.id).map(s => (
                      <div key={s.id} className="flex justify-between items-center" style={{ padding: '0.4rem 0', borderBottom: '1px solid var(--border)' }}>
                        <span className="text-sm">📍 {s.city}</span>
                        <button className="btn btn-primary btn-sm" onClick={() => addToStop(addingAct, s.id)}>Add</button>
                      </div>
                    ))
                  }
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
