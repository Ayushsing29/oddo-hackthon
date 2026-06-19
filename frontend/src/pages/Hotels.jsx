import { useState, useEffect, useRef } from 'react';
import { api } from '../api';

const FEATURED_HOTELS = [
  { name: 'The Taj Mahal Palace', city: 'Mumbai',    stars: 5, price: 18000, rating: 4.8, type: 'Luxury',    image: '🏰', amenities: ['Pool','Spa','WiFi','Restaurant'], lat: 18.9220, lng: 72.8347 },
  { name: 'ITC Maurya',           city: 'Delhi',     stars: 5, price: 15000, rating: 4.7, type: 'Luxury',    image: '🏨', amenities: ['Pool','Spa','WiFi','Bar'],        lat: 28.5975, lng: 77.1703 },
  { name: 'Zostel Goa',           city: 'Goa',       stars: 2, price: 800,   rating: 4.5, type: 'Hostel',    image: '🏖️', amenities: ['WiFi','Kitchen','Lockers'],       lat: 15.2993, lng: 74.1240 },
  { name: 'Rambagh Palace',       city: 'Jaipur',    stars: 5, price: 22000, rating: 4.9, type: 'Heritage',  image: '🏯', amenities: ['Pool','Spa','WiFi','Restaurant'], lat: 26.8900, lng: 75.8100 },
  { name: 'Kumarakom Lake Resort',city: 'Kerala',    stars: 5, price: 12000, rating: 4.8, type: 'Resort',    image: '🌴', amenities: ['Pool','Spa','WiFi','Ayurveda'],   lat: 9.6150,  lng: 76.4290 },
  { name: 'OYO Rooms Varanasi',   city: 'Varanasi',  stars: 2, price: 1200,  rating: 3.9, type: 'Budget',    image: '🪔', amenities: ['WiFi','AC','Breakfast'],          lat: 25.3176, lng: 82.9739 },
  { name: 'The Leela Palace',     city: 'Bangalore', stars: 5, price: 14000, rating: 4.7, type: 'Luxury',    image: '🌆', amenities: ['Pool','Spa','WiFi','Restaurant'], lat: 12.9716, lng: 77.5946 },
  { name: 'Zostel Manali',        city: 'Manali',    stars: 2, price: 600,   rating: 4.6, type: 'Hostel',    image: '🏔️', amenities: ['WiFi','Common Area','Bonfire'],   lat: 32.2396, lng: 77.1887 },
  { name: 'Taj Lake Palace',      city: 'Udaipur',   stars: 5, price: 25000, rating: 4.9, type: 'Heritage',  image: '🏰', amenities: ['Pool','Spa','WiFi','Boat'],       lat: 24.5763, lng: 73.6831 },
  { name: 'Ibis Styles Agra',     city: 'Agra',      stars: 3, price: 3500,  rating: 4.2, type: 'Mid-range', image: '🕌', amenities: ['WiFi','Restaurant','AC'],         lat: 27.1767, lng: 78.0081 },
];

const HOTEL_TYPES = ['All','Luxury','Heritage','Resort','Mid-range','Budget','Hostel'];

/* ── Leaflet Map ── */
function HotelMap({ hotels, selected }) {
  const mapRef = useRef(null);
  const instanceRef = useRef(null);
  const markersRef = useRef([]);
  const LRef = useRef(null);

  // Init map once
  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css'; link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    import('leaflet').then(L => {
      if (instanceRef.current) return;
      LRef.current = L;
      const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
      instanceRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18,
      }).addTo(map);
    });
    return () => {
      if (instanceRef.current) { instanceRef.current.remove(); instanceRef.current = null; markersRef.current = []; }
    };
  }, []);

  // Re-draw markers whenever hotels list changes
  useEffect(() => {
    if (!instanceRef.current || !LRef.current) return;
    const L = LRef.current;
    // Remove old markers
    markersRef.current.forEach(m => m.marker.remove());
    markersRef.current = [];

    hotels.forEach(h => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:#6366f1;color:#fff;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,.35);border:2px solid #fff">${h.image}</div>`,
        iconSize: [32, 32], iconAnchor: [16, 16],
      });
      const m = L.marker([h.lat, h.lng], { icon })
        .addTo(instanceRef.current)
        .bindPopup(
          `<div style="min-width:160px"><b style="font-size:13px">${h.name}</b><br>` +
          `<span style="color:#6b7280;font-size:12px">📍 ${h.city}</span><br>` +
          `<b style="color:#6366f1">₹${h.price.toLocaleString()}/night</b> &nbsp; ★ ${h.rating}<br>` +
          `<span style="font-size:11px">${h.type} · ${'⭐'.repeat(h.stars)}</span></div>`
        );
      markersRef.current.push({ hotel: h, marker: m });
    });

    // Fit map to show all markers
    if (hotels.length > 1) {
      const bounds = L.latLngBounds(hotels.map(h => [h.lat, h.lng]));
      instanceRef.current.fitBounds(bounds, { padding: [40, 40] });
    } else if (hotels.length === 1) {
      instanceRef.current.setView([hotels[0].lat, hotels[0].lng], 13);
    }
  }, [hotels]);

  // Pan + open popup on selected
  useEffect(() => {
    if (!selected || !instanceRef.current) return;
    instanceRef.current.setView([selected.lat, selected.lng], 15, { animate: true });
    const found = markersRef.current.find(m => m.hotel.name === selected.name);
    if (found) found.marker.openPopup();
  }, [selected]);

  return <div ref={mapRef} style={{ width: '100%', flex: 1, minHeight: 0 }} />;
}

/* ── Booking Modal ── */
function BookingModal({ hotel, onClose, onBooked }) {
  const nights = (ci, co) => {
    if (!ci || !co) return 1;
    const diff = (new Date(co) - new Date(ci)) / 86400000;
    return diff > 0 ? diff : 1;
  };
  const [form, setForm] = useState({ checkin: '', checkout: '', guests: '1', name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const n = nights(form.checkin, form.checkout);
  const total = hotel.price * n * Number(form.guests || 1);

  async function submit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.checkin || !form.checkout) return setError('Fill all required fields');
    setLoading(true);
    try {
      await api.post('/hotel-bookings', { ...form, guests: Number(form.guests), hotel_name: hotel.name, city: hotel.city, type: hotel.type, price: hotel.price, lat: hotel.lat, lng: hotel.lng });
      onBooked();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Book {hotel.image} {hotel.name}</h3>
          <button className="btn btn-outline btn-sm" onClick={onClose}>✕</button>
        </div>
        <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>📍 {hotel.city} · ₹{hotel.price.toLocaleString()}/night</p>
        <form onSubmit={submit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Check-in *</label>
              <input type="date" value={form.checkin} onChange={e => setForm(f => ({ ...f, checkin: e.target.value }))} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Check-out *</label>
              <input type="date" value={form.checkout} onChange={e => setForm(f => ({ ...f, checkout: e.target.value }))} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Guests</label>
              <select value={form.guests} onChange={e => setForm(f => ({ ...f, guests: e.target.value }))}>
                {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guest{n>1?'s':''}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Phone</label>
              <input placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Full Name *</label>
              <input placeholder="Your name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Email *</label>
              <input type="email" placeholder="you@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
          </div>

          {form.checkin && form.checkout && (
            <div className="booking-summary">
              <span>₹{hotel.price.toLocaleString()} × {n} night{n>1?'s':''} × {form.guests} guest{form.guests>1?'s':''}</span>
              <strong>Total: ₹{total.toLocaleString()}</strong>
            </div>
          )}

          {error && <p className="error-msg">{error}</p>}
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Booking…' : '✅ Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Main Component ── */
export default function Hotels() {
  const [tab, setTab] = useState('search'); // 'search' | 'mybookings'
  const [city, setCity] = useState('');
  const [type, setType] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(null); // hotel to book
  const [myBookings, setMyBookings] = useState([]);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (tab === 'mybookings') api.get('/hotel-bookings').then(setMyBookings).catch(() => {});
  }, [tab]);

  const results = FEATURED_HOTELS.filter(h => {
    const matchCity  = !city     || h.city.toLowerCase().includes(city.toLowerCase());
    const matchType  = type === 'All' || h.type === type;
    const matchPrice = !maxPrice || h.price <= Number(maxPrice);
    return matchCity && matchType && matchPrice;
  });

  async function cancelBooking(id) {
    await api.delete(`/hotel-bookings/${id}`);
    setMyBookings(b => b.filter(x => x.id !== id));
  }

  function handleBooked() {
    setBooking(null);
    setConfirmed(true);
    setTimeout(() => setConfirmed(false), 4000);
    api.get('/hotel-bookings').then(setMyBookings);
  }

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h1 style={{ marginBottom: 0 }}>🏨 Hotels</h1>
          <p className="text-muted text-sm">Book hotels directly in the app</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className={`btn btn-sm${tab === 'search' ? ' btn-primary' : ' btn-outline'}`} onClick={() => setTab('search')}>🔍 Search</button>
          <button className={`btn btn-sm${tab === 'mybookings' ? ' btn-primary' : ' btn-outline'}`} onClick={() => setTab('mybookings')}>📋 My Bookings</button>
        </div>
      </div>

      {confirmed && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '12px 16px', marginBottom: '1rem', color: '#166534', fontWeight: 600 }}>
          ✅ Booking confirmed! Check "My Bookings" to view it.
        </div>
      )}

      {/* ── SEARCH TAB ── */}
      {tab === 'search' && (
        <>
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <div className="transport-search-grid">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>City</label>
                <input placeholder="e.g. Goa, Mumbai" value={city} onChange={e => { setCity(e.target.value); setSelected(null); }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Type</label>
                <select value={type} onChange={e => setType(e.target.value)}>
                  {HOTEL_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Max ₹/night</label>
                <input type="number" placeholder="Any" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
              </div>
              {(city || type !== 'All' || maxPrice) && (
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button className="btn btn-outline btn-sm" onClick={() => { setCity(''); setType('All'); setMaxPrice(''); }}>✕ Clear</button>
                </div>
              )}
            </div>
          </div>

          <div className="hotel-layout">
            {/* Hotel list */}
            <div className="hotel-list">
              <p className="text-muted text-sm" style={{ marginBottom: '0.75rem' }}>{results.length} hotels — click to see on map</p>
              {results.length === 0
                ? <div className="empty-state"><p>No hotels found.</p></div>
                : results.map((h, i) => (
                  <div key={i} className={`card hotel-card${selected?.name === h.name ? ' hotel-card-active' : ''}`}
                    onClick={() => setSelected(h)}>
                    <div className="hotel-card-top">
                      <span className="hotel-emoji">{h.image}</span>
                      <div style={{ flex: 1 }}>
                        <div className="hotel-name">{h.name}</div>
                        <div className="text-muted text-sm">📍 {h.city}</div>
                        <div style={{ display:'flex', gap:4, marginTop:4, flexWrap:'wrap' }}>
                          <span className="badge badge-muted">{h.type}</span>
                          <span className="badge badge-muted">{'⭐'.repeat(h.stars)}</span>
                          <span className="badge badge-success">★ {h.rating}</span>
                        </div>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div className="hotel-price">₹{h.price.toLocaleString()}</div>
                        <div className="text-xs text-muted">per night</div>
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:8 }}>
                      {h.amenities.map(a => <span key={a} className="tag">{a}</span>)}
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <button className="btn btn-primary btn-sm" onClick={e => { e.stopPropagation(); setBooking(h); }}>
                        📅 Book Now
                      </button>
                    </div>
                  </div>
                ))
              }
            </div>

            {/* Map */}
            <div className="hotel-map-panel">
              <div className="hotel-map-label">
                🗺️ {selected ? `${selected.name}, ${selected.city}` : 'All Hotels — OpenStreetMap'}
              </div>
              <HotelMap hotels={results.length ? results : FEATURED_HOTELS} selected={selected} />
            </div>
          </div>
        </>
      )}

      {/* ── MY BOOKINGS TAB ── */}
      {tab === 'mybookings' && (
        <div>
          {myBookings.length === 0
            ? <div className="empty-state"><div className="icon">📋</div><p>No bookings yet. Search and book a hotel!</p></div>
            : myBookings.map(b => (
              <div key={b.id} className="card" style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>🏨 {b.hotel_name}</div>
                    <div className="text-muted text-sm">📍 {b.city}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-muted">📅 {b.checkin} → {b.checkout}</span>
                      <span className="badge badge-muted">👥 {b.guests} guest{b.guests > 1 ? 's' : ''}</span>
                      <span className="badge badge-muted">₹{b.price?.toLocaleString()}/night</span>
                      <span className="badge badge-success">✅ {b.status}</span>
                    </div>
                    <div className="text-sm" style={{ marginTop: 6 }}>👤 {b.name} · {b.email}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => cancelBooking(b.id)}>Cancel</button>
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* Booking modal */}
      {booking && <BookingModal hotel={booking} onClose={() => setBooking(null)} onBooked={handleBooked} />}
    </div>
  );
}
