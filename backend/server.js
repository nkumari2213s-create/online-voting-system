require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { initSchema } = require('./db/database');
const { seedDatabase } = require('./db/seed');

const authRoutes = require('./routes/authRoutes');
const votingRoutes = require('./routes/votingRoutes');
const resultsRoutes = require('./routes/resultsRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Initialize schema and auto-seed on first boot so the app runs out of the box
initSchema();
const seedStatus = seedDatabase({ force: false });
if (seedStatus.seeded) {
  console.log('[CivicVote DB] Auto-seeded initial Indian election dataset:', seedStatus);
}

app.use(helmet());
app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: false,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'CivicVote India API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/voting', votingRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`CivicVote India API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
