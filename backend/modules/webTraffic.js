const { WebEvent } = require('../models/models');

// In-memory rolling counters for live dashboard numbers.
// Historical detail lives in MongoDB; this is just for instant UI feedback.
const state = {
  activeSessions: new Map(), // sessionId -> lastSeen timestamp
  pageViewsLastMinute: []
};

const ACTIVE_WINDOW_MS = 60 * 1000;

function cleanup() {
  const now = Date.now();
  for (const [sid, lastSeen] of state.activeSessions) {
    if (now - lastSeen > ACTIVE_WINDOW_MS) state.activeSessions.delete(sid);
  }
  state.pageViewsLastMinute = state.pageViewsLastMinute.filter(
    (t) => now - t <= ACTIVE_WINDOW_MS
  );
}

function registerWebTrafficRoutes(app, io) {
  // The tracking beacon (see public/beacon.js) POSTs here from any page you embed it on
  app.post('/api/track', async (req, res) => {
    try {
      const { path, referrer, sessionId } = req.body || {};
      if (!sessionId) return res.status(400).json({ error: 'sessionId required' });

      const now = Date.now();
      state.activeSessions.set(sessionId, now);
      state.pageViewsLastMinute.push(now);
      cleanup();

      const event = { path: path || '/', referrer: referrer || '', sessionId };
      WebEvent.create(event).catch((err) =>
        console.error('Failed to save web event:', err.message)
      );

      io.emit('web-traffic', {
        timestamp: new Date(),
        path: event.path,
        activeSessions: state.activeSessions.size,
        pageViewsLastMinute: state.pageViewsLastMinute.length
      });

      res.status(204).end();
    } catch (err) {
      console.error('Track endpoint error:', err.message);
      res.status(500).json({ error: 'internal error' });
    }
  });

  // Serve the tiny embeddable beacon script
  app.get('/beacon.js', (req, res) => {
    res.sendFile(require('path').join(__dirname, '..', 'public', 'beacon.js'));
  });

  // Periodic heartbeat so the dashboard updates even with no new visits
  setInterval(() => {
    cleanup();
    io.emit('web-traffic-heartbeat', {
      timestamp: new Date(),
      activeSessions: state.activeSessions.size,
      pageViewsLastMinute: state.pageViewsLastMinute.length
    });
  }, 5000);

  console.log('Web traffic module started (routes: POST /api/track, GET /beacon.js)');
}

module.exports = { registerWebTrafficRoutes };
