const router = require('express').Router();
const { Trip, Stop } = require('../db');
const { auth } = require('../middleware');

// Stops
router.post('/trips/:tripId/stops', auth, async (req, res) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.tripId, user_id: req.user.id });
    if (!trip) return res.status(403).json({ error: 'Forbidden' });
    const { city, country, start_date, end_date, order_index } = req.body;
    const stop = await Stop.create({ trip_id: req.params.tripId, city, country, start_date, end_date, order_index: order_index ?? 0 });
    res.json({ ...stop.toObject(), id: stop._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/stops/:id', auth, async (req, res) => {
  try {
    const { city, country, start_date, end_date, order_index } = req.body;
    const stop = await Stop.findByIdAndUpdate(req.params.id, { city, country, start_date, end_date, order_index }, { new: true });
    res.json({ ...stop.toObject(), id: stop._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/stops/:id', auth, async (req, res) => {
  try {
    await Stop.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Activities (embedded in Stop)
router.post('/stops/:stopId/activities', auth, async (req, res) => {
  try {
    const { name, description, category, cost, duration, date, time, image } = req.body;
    const stop = await Stop.findById(req.params.stopId);
    if (!stop) return res.status(404).json({ error: 'Stop not found' });
    stop.activities.push({ name, description, category, cost: cost ?? 0, duration, date, time, image });
    await stop.save();
    const activity = stop.activities[stop.activities.length - 1];
    res.json({ ...activity.toObject(), id: activity._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/activities/:id', auth, async (req, res) => {
  try {
    const { name, description, category, cost, duration, date, time, image } = req.body;
    const stop = await Stop.findOne({ 'activities._id': req.params.id });
    if (!stop) return res.status(404).json({ error: 'Not found' });
    const act = stop.activities.id(req.params.id);
    Object.assign(act, { name, description, category, cost, duration, date, time, image });
    await stop.save();
    res.json({ ...act.toObject(), id: act._id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/activities/:id', auth, async (req, res) => {
  try {
    const stop = await Stop.findOne({ 'activities._id': req.params.id });
    if (!stop) return res.status(404).json({ error: 'Not found' });
    stop.activities.id(req.params.id).deleteOne();
    await stop.save();
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
