const mongoose = require('mongoose');

const NetworkSampleSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  rxBytesPerSec: Number,
  txBytesPerSec: Number,
  activeConnections: Number,
  topPorts: [{ port: Number, count: Number }]
});

const WebEventSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  path: String,
  referrer: String,
  sessionId: String,
  country: String
});

const RoadSampleSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  label: String,
  lat: Number,
  lon: Number,
  currentSpeed: Number,
  freeFlowSpeed: Number,
  congestionPercent: Number,
  source: { type: String, enum: ['tomtom', 'simulated'], default: 'simulated' }
});

module.exports = {
  NetworkSample: mongoose.model('NetworkSample', NetworkSampleSchema),
  WebEvent: mongoose.model('WebEvent', WebEventSchema),
  RoadSample: mongoose.model('RoadSample', RoadSampleSchema)
};
