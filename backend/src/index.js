



require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/trips', require('./routes/trips'));
app.use('/api', require('./routes/itinerary'));
app.use('/api', require('./routes/misc'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const fs = require('fs');
const DIST = path.join(__dirname, '../../frontend/dist');
const INDEX_FILE = path.join(DIST, 'index.html');

// Vercel/serverless often won’t include frontend build output unless configured.
// Don't hard-fail with 500s; keep API working and (when available) serve the SPA.
const hasDist = fs.existsSync(INDEX_FILE);

if (hasDist) {
  app.use(express.static(DIST));

  // SPA fallback (helps Vite/React Router routes work on the deployed URL)
  app.get('*', (req, res, next) => {
    // Let API routes continue to their handlers
    if (req.path.startsWith('/api/')) return next();
    if (req.path === '/api') return next();

    res.sendFile(INDEX_FILE);
  });
} else {
  console.warn(`[Traveloop] Missing frontend build output at: ${INDEX_FILE}`);

  // If frontend assets are missing, return a clean 404 for non-API routes
  // (so the API still works and you can spot the actual issue).
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    return res.status(404).send('Frontend build not found. Build the frontend and deploy dist.');
  });
}

const PORT = process.env.PORT || 4000;

if (!process.env.MONGO_URI) {
  console.error('[Traveloop] Missing MONGO_URI in environment/.env');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Traveloop API running on http://localhost:${PORT}`));
  })
  .catch(err => { console.error('MongoDB connection failed:', err); process.exit(1); });



