const router = require('express').Router();
const { BudgetItem, ChecklistItem, Note, User, SavedDestination, HotelBooking } = require('../db');
const { auth } = require('../middleware');

// Budget
router.get('/trips/:tripId/budget', auth, async (req, res) => {
  try { res.json(await BudgetItem.find({ trip_id: req.params.tripId }).sort({ date: 1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/trips/:tripId/budget', auth, async (req, res) => {
  try {
    const { category, label, amount, date } = req.body;
    const item = await BudgetItem.create({ trip_id: req.params.tripId, category, label, amount, date });
    res.json({ ...item.toObject(), id: item._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/budget/:id', auth, async (req, res) => {
  try { await BudgetItem.findByIdAndDelete(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Checklist
router.get('/trips/:tripId/checklist', auth, async (req, res) => {
  try { res.json(await ChecklistItem.find({ trip_id: req.params.tripId })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/trips/:tripId/checklist', auth, async (req, res) => {
  try {
    const { label, category } = req.body;
    const item = await ChecklistItem.create({ trip_id: req.params.tripId, label, category: category || 'general' });
    res.json({ ...item.toObject(), id: item._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/checklist/:id', auth, async (req, res) => {
  try {
    const { label, category, is_checked } = req.body;
    const item = await ChecklistItem.findByIdAndUpdate(req.params.id, { label, category, is_checked }, { new: true });
    res.json({ ...item.toObject(), id: item._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/checklist/:id', auth, async (req, res) => {
  try { await ChecklistItem.findByIdAndDelete(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Notes
router.get('/trips/:tripId/notes', auth, async (req, res) => {
  try { res.json(await Note.find({ trip_id: req.params.tripId }).sort({ createdAt: -1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/trips/:tripId/notes', auth, async (req, res) => {
  try {
    const { content, stop_id } = req.body;
    const note = await Note.create({ trip_id: req.params.tripId, stop_id: stop_id || null, content });
    res.json({ ...note.toObject(), id: note._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/notes/:id', auth, async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { content: req.body.content }, { new: true });
    res.json({ ...note.toObject(), id: note._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/notes/:id', auth, async (req, res) => {
  try { await Note.findByIdAndDelete(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    const saved = await SavedDestination.find({ user_id: req.user.id });
    res.json({ ...user.toObject(), id: user._id, saved_destinations: saved });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, avatar, language } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { name, avatar, language }, { new: true }).select('-password');
    res.json({ ...user.toObject(), id: user._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/profile', auth, async (req, res) => {
  try { await User.findByIdAndDelete(req.user.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/profile/saved', auth, async (req, res) => {
  try {
    const { city, country } = req.body;
    const exists = await SavedDestination.findOne({ user_id: req.user.id, city });
    if (!exists) await SavedDestination.create({ user_id: req.user.id, city, country });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/profile/saved/:city', auth, async (req, res) => {
  try { await SavedDestination.deleteOne({ user_id: req.user.id, city: req.params.city }); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Cities
const CITIES = [
  { city: 'Paris', country: 'France', region: 'Europe', cost_index: 4, popularity: 98 },
  { city: 'Tokyo', country: 'Japan', region: 'Asia', cost_index: 3, popularity: 97 },
  { city: 'New York', country: 'USA', region: 'Americas', cost_index: 5, popularity: 96 },
  { city: 'London', country: 'UK', region: 'Europe', cost_index: 5, popularity: 95 },
  { city: 'Rome', country: 'Italy', region: 'Europe', cost_index: 3, popularity: 94 },
  { city: 'Barcelona', country: 'Spain', region: 'Europe', cost_index: 3, popularity: 93 },
  { city: 'Bangkok', country: 'Thailand', region: 'Asia', cost_index: 1, popularity: 92 },
  { city: 'Dubai', country: 'UAE', region: 'Middle East', cost_index: 4, popularity: 91 },
  { city: 'Sydney', country: 'Australia', region: 'Oceania', cost_index: 4, popularity: 90 },
  { city: 'Amsterdam', country: 'Netherlands', region: 'Europe', cost_index: 4, popularity: 89 },
  { city: 'Singapore', country: 'Singapore', region: 'Asia', cost_index: 4, popularity: 88 },
  { city: 'Istanbul', country: 'Turkey', region: 'Europe/Asia', cost_index: 2, popularity: 87 },
  { city: 'Prague', country: 'Czech Republic', region: 'Europe', cost_index: 2, popularity: 86 },
  { city: 'Bali', country: 'Indonesia', region: 'Asia', cost_index: 1, popularity: 85 },
  { city: 'Lisbon', country: 'Portugal', region: 'Europe', cost_index: 2, popularity: 84 },
  { city: 'Vienna', country: 'Austria', region: 'Europe', cost_index: 3, popularity: 83 },
  { city: 'Seoul', country: 'South Korea', region: 'Asia', cost_index: 3, popularity: 82 },
  { city: 'Mexico City', country: 'Mexico', region: 'Americas', cost_index: 2, popularity: 81 },
  { city: 'Cairo', country: 'Egypt', region: 'Africa', cost_index: 1, popularity: 80 },
  { city: 'Mumbai', country: 'India', region: 'Asia', cost_index: 1, popularity: 79 },
];

router.get('/cities', (req, res) => {
  const { q, region } = req.query;
  let results = CITIES;
  if (q) results = results.filter(c => c.city.toLowerCase().includes(q.toLowerCase()) || c.country.toLowerCase().includes(q.toLowerCase()));
  if (region) results = results.filter(c => c.region === region);
  res.json(results);
});

// Activities
const ACTIVITIES = [
  { id: 'a1', name: 'Eiffel Tower Visit', city: 'Paris', category: 'sightseeing', cost: 25, duration: 120, description: 'Visit the iconic iron tower', image: '🗼' },
  { id: 'a2', name: 'Louvre Museum', city: 'Paris', category: 'culture', cost: 17, duration: 180, description: "World's largest art museum", image: '🏛️' },
  { id: 'a3', name: 'Tsukiji Fish Market', city: 'Tokyo', category: 'food', cost: 0, duration: 90, description: 'Famous fish market tour', image: '🐟' },
  { id: 'a4', name: 'Mount Fuji Day Trip', city: 'Tokyo', category: 'adventure', cost: 80, duration: 480, description: 'Day trip to iconic volcano', image: '🗻' },
  { id: 'a5', name: 'Central Park Walk', city: 'New York', category: 'outdoor', cost: 0, duration: 60, description: 'Stroll through Central Park', image: '🌳' },
  { id: 'a6', name: 'Statue of Liberty', city: 'New York', category: 'sightseeing', cost: 24, duration: 180, description: 'Ferry to Liberty Island', image: '🗽' },
  { id: 'a7', name: 'Colosseum Tour', city: 'Rome', category: 'culture', cost: 16, duration: 120, description: 'Ancient Roman amphitheater', image: '🏟️' },
  { id: 'a8', name: 'Vatican Museums', city: 'Rome', category: 'culture', cost: 20, duration: 180, description: 'Sistine Chapel and more', image: '⛪' },
  { id: 'a9', name: 'Sagrada Familia', city: 'Barcelona', category: 'sightseeing', cost: 26, duration: 90, description: "Gaudí's masterpiece basilica", image: '⛪' },
  { id: 'a10', name: 'Thai Cooking Class', city: 'Bangkok', category: 'food', cost: 35, duration: 180, description: 'Learn authentic Thai cooking', image: '🍜' },
  { id: 'a11', name: 'Burj Khalifa', city: 'Dubai', category: 'sightseeing', cost: 40, duration: 90, description: "World's tallest building", image: '🏙️' },
  { id: 'a12', name: 'Opera House Tour', city: 'Sydney', category: 'culture', cost: 43, duration: 60, description: 'Iconic performing arts venue', image: '🎭' },
  { id: 'a13', name: 'Anne Frank House', city: 'Amsterdam', category: 'culture', cost: 16, duration: 90, description: 'Historic WWII museum', image: '🏠' },
  { id: 'a14', name: 'Hagia Sophia', city: 'Istanbul', category: 'culture', cost: 0, duration: 90, description: 'Byzantine architectural marvel', image: '🕌' },
  { id: 'a15', name: 'Ubud Rice Terraces', city: 'Bali', category: 'outdoor', cost: 5, duration: 120, description: 'Scenic terraced rice fields', image: '🌾' },
];

router.get('/activities', (req, res) => {
  const { city, category, max_cost } = req.query;
  let results = ACTIVITIES;
  if (city) results = results.filter(a => a.city.toLowerCase().includes(city.toLowerCase()));
  if (category) results = results.filter(a => a.category === category);
  if (max_cost) results = results.filter(a => a.cost <= Number(max_cost));
  res.json(results);
});

// Hotel Bookings
router.post('/hotel-bookings', auth, async (req, res) => {
  try {
    const { hotel_name, city, type, price, lat, lng, checkin, checkout, guests, name, email, phone } = req.body;
    const booking = await HotelBooking.create({ user_id: req.user.id, hotel_name, city, type, price, lat, lng, checkin, checkout, guests, name, email, phone });
    res.json({ ...booking.toObject(), id: booking._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/hotel-bookings', auth, async (req, res) => {
  try {
    const bookings = await HotelBooking.find({ user_id: req.user.id }).sort({ createdAt: -1 });
    res.json(bookings.map(b => ({ ...b.toObject(), id: b._id })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/hotel-bookings/:id', auth, async (req, res) => {
  try {
    await HotelBooking.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
