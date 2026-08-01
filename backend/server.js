require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const { startNetworkTrafficModule } = require('./modules/networkTraffic');
const { registerWebTrafficRoutes } = require('./modules/webTraffic');
const { startRoadTrafficModule } = require('./modules/roadTraffic');
const { NetworkSample, WebEvent, RoadSample } = require('./models/models');

const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const MONGODB_URI = process.env.MONGODB_URI;

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: CORS_ORIGIN, methods: ['GET', 'POST'] }
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'trafficpulse-backend' });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mongoConnected: mongoose.connection.readyState === 1,
    uptime: process.uptime()
  });
});

// Historical data endpoints for each module (used for initial chart load)
app.get('/api/history/network', async (req, res) => {
  const samples = await NetworkSample.find().sort({ timestamp: -1 }).limit(50);
  res.json(samples.reverse());
});

app.get('/api/history/web', async (req, res) => {
  const events = await WebEvent.find().sort({ timestamp: -1 }).limit(100);
  res.json(events.reverse());
});

app.get('/api/history/road', async (req, res) => {
  const samples = await RoadSample.find().sort({ timestamp: -1 }).limit(50);
  res.json(samples.reverse());
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

registerWebTrafficRoutes(app, io);

async function start() {
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log('Connected to MongoDB Atlas');
    } catch (err) {
      console.error('MongoDB connection failed, continuing without persistence:', err.message);
    }
  } else {
    console.warn('No MONGODB_URI set - running without persistence (live data still works)');
  }

  startNetworkTrafficModule(io);
  startRoadTrafficModule(io);

  server.listen(PORT, () => {
    console.log(`TrafficPulse backend listening on port ${PORT}`);
  });
}

start();
