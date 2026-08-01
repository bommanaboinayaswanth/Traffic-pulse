const si = require('systeminformation');
const { NetworkSample } = require('../models/models');

// Polls the real network interfaces of the machine this backend runs on
// and broadcasts live bandwidth + connection stats over Socket.io.
// This is genuinely real data - no API key or external service required.
function startNetworkTrafficModule(io) {
  const INTERVAL_MS = 3000;

  setInterval(async () => {
    try {
      const stats = await si.networkStats();
      const connections = await si.networkConnections();

      const main = stats[0] || { rx_sec: 0, tx_sec: 0 };

      // Count active connections by remote port to spot top talkers
      const portCounts = {};
      connections.forEach((c) => {
        if (c.peerport) {
          portCounts[c.peerport] = (portCounts[c.peerport] || 0) + 1;
        }
      });
      const topPorts = Object.entries(portCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([port, count]) => ({ port: Number(port), count }));

      const sample = {
        timestamp: new Date(),
        rxBytesPerSec: Math.round(main.rx_sec || 0),
        txBytesPerSec: Math.round(main.tx_sec || 0),
        activeConnections: connections.length,
        topPorts
      };

      io.emit('network-traffic', sample);

      // Persist every sample - fine at this cadence, free-tier friendly
      NetworkSample.create(sample).catch((err) =>
        console.error('Failed to save network sample:', err.message)
      );
    } catch (err) {
      console.error('Network traffic module error:', err.message);
    }
  }, INTERVAL_MS);

  console.log('Network traffic module started (interval: %dms)', INTERVAL_MS);
}

module.exports = { startNetworkTrafficModule };
