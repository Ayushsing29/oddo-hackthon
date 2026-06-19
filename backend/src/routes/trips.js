const router = require('express').Router();
const { v4: uuid } = require('uuid');
const { Trip, Stop } = require('../db');
const { auth } = require('../middleware');

router.get('/', auth, async (req, res) => {
  try {
    const trips = await Trip.find({ user_id: req.user.id }).sort({ createdAt: -1 });
    const result = await Promise.all(trips.map(async t => {
      const stop_count = await Stop.countDocuments({ trip_id: t._id });
      return { ...t.toObject(), id: t._id, stop_count };
    }));
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/share/:token', async (req, res) => {
  try {
    const trip = await Trip.findOne({ share_token: req.params.token, is_public: true });
    if (!trip) return res.status(404).json({ error: 'Not found or not public' });
    const stops = await Stop.find({ trip_id: trip._id }).sort({ order_index: 1 });
    res.json({ ...trip.toObject(), id: trip._id, stops: stops.map(s => ({ ...s.toObject(), id: s._id })) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!trip) return res.status(404).json({ error: 'Not found' });
    const stops = await Stop.find({ trip_id: trip._id }).sort({ order_index: 1 });
    res.json({ ...trip.toObject(), id: trip._id, stops: stops.map(s => ({ ...s.toObject(), id: s._id })) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, description, start_date, end_date, cover_photo, total_budget } = req.body;
    if (!name) return res.status(400).json({ error: 'Name required' });
    const trip = await Trip.create({
      user_id: req.user.id, name, description, start_date, end_date,
      cover_photo, share_token: uuid().replace(/-/g, ''), total_budget: total_budget || 0,
    });
    res.json({ ...trip.toObject(), id: trip._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description, start_date, end_date, cover_photo, is_public, total_budget } = req.body;
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      { name, description, start_date, end_date, cover_photo, is_public, total_budget },
      { new: true }
    );
    res.json({ ...trip.toObject(), id: trip._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Trip.deleteOne({ _id: req.params.id, user_id: req.user.id });
    await Stop.deleteMany({ trip_id: req.params.id });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
