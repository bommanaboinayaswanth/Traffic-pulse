const axios = require('axios');
const { RoadSample } = require('../models/models');

const LAT = parseFloat(process.env.ROAD_TRAFFIC_LAT || '40.7580');
const LON = parseFloat(process.env.ROAD_TRAFFIC_LON || '-73.9855');
const LABEL = process.env.ROAD_TRAFFIC_LABEL || 'Times Square, NYC';
const API_KEY = process.env.TOMTOM_API_KEY || '';

// Simple deterministic-ish simulator: speed dips during "rush hour" windows
// so the demo always shows realistic-looking congestion patterns.
function simulateSample() {
  const hour = new Date().getHours();
  const isRushHour = (hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20);
  const freeFlowSpeed = 55;
  const baseCongestion = isRushHour ? 0.55 : 0.15;
  const noise = (Math.random() - 0.5) * 0.2;
  const congestionRatio = Math.min(0.95, Math.max(0.05, baseCongestion + noise));
  const currentSpeed = Math.round(freeFlowSpeed * (1 - congestionRatio));

  return {
    label: LABEL,
    lat: LAT,
    lon: LON,
    currentSpeed,
    freeFlowSpeed,
    congestionPercent: Math.round(congestionRatio * 100),
    source: 'simulated'
  };
}

async function fetchTomTomSample() {
  const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json`;
  const { data } = await axios.get(url, {
    params: { point: `${LAT},${LON}`, key: API_KEY },
    timeout: 5000
  });

  const seg = data.flowSegmentData;
  const freeFlowSpeed = seg.freeFlowSpeed;
  const currentSpeed = seg.currentSpeed;
  const congestionPercent = Math.round(
    Math.max(0, (1 - currentSpeed / freeFlowSpeed) * 100)
  );

  return {
    label: LABEL,
    lat: LAT,
    lon: LON,
    currentSpeed,
    freeFlowSpeed,
    congestionPercent,
    source: 'tomtom'
  };
}

function startRoadTrafficModule(io) {
  const INTERVAL_MS = 15000; // stays well within TomTom's 2,500/day free quota

  setInterval(async () => {
    let sample;
    try {
      if (API_KEY) {
        sample = await fetchTomTomSample();
      } else {
        sample = simulateSample();
      }
    } catch (err) {
      console.error('TomTom fetch failed, falling back to simulator:', err.message);
      sample = simulateSample();
    }

    sample.timestamp = new Date();
    io.emit('road-traffic', sample);

    RoadSample.create(sample).catch((err) =>
      console.error('Failed to save road sample:', err.message)
    );
  }, INTERVAL_MS);

  console.log(
    'Road traffic module started (source: %s, interval: %dms)',
    API_KEY ? 'TomTom API' : 'simulator (set TOMTOM_API_KEY for live data)',
    INTERVAL_MS
  );
}

module.exports = { startRoadTrafficModule };
