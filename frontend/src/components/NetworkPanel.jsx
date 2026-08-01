import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { socket, BACKEND_BASE } from '../socket';

const MAX_POINTS = 40;

export default function NetworkPanel() {
  const [data, setData] = useState([]);
  const [latest, setLatest] = useState(null);

  useEffect(() => {
    fetch(`${BACKEND_BASE}/api/history/network`)
      .then((r) => r.json())
      .then((history) =>
        setData(
          history.map((s) => ({
            time: new Date(s.timestamp).toLocaleTimeString(),
            rx: Math.round(s.rxBytesPerSec / 1024),
            tx: Math.round(s.txBytesPerSec / 1024)
          }))
        )
      )
      .catch(() => {});

    function onSample(sample) {
      setLatest(sample);
      setData((prev) => {
        const next = [
          ...prev,
          {
            time: new Date(sample.timestamp).toLocaleTimeString(),
            rx: Math.round(sample.rxBytesPerSec / 1024),
            tx: Math.round(sample.txBytesPerSec / 1024)
          }
        ];
        return next.slice(-MAX_POINTS);
      });
    }

    socket.on('network-traffic', onSample);
    return () => socket.off('network-traffic', onSample);
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
        <Stat label="Download" value={latest ? `${Math.round(latest.rxBytesPerSec / 1024)} KB/s` : '—'} />
        <Stat label="Upload" value={latest ? `${Math.round(latest.txBytesPerSec / 1024)} KB/s` : '—'} />
        <Stat label="Active connections" value={latest ? latest.activeConnections : '—'} />
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2d38" />
          <XAxis dataKey="time" stroke="#8b8f9c" fontSize={11} />
          <YAxis stroke="#8b8f9c" fontSize={11} label={{ value: 'KB/s', angle: -90, position: 'insideLeft', fill: '#8b8f9c' }} />
          <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2a2d38' }} />
          <Line type="monotone" dataKey="rx" stroke="#3ddc97" name="Download" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="tx" stroke="#ff7a5c" name="Upload" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
      {latest && latest.topPorts && latest.topPorts.length > 0 && (
        <div style={{ marginTop: 16, color: '#8b8f9c', fontSize: 13 }}>
          Top ports: {latest.topPorts.map((p) => `${p.port} (${p.count})`).join(', ')}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ background: '#1a1d27', padding: '12px 20px', borderRadius: 8, minWidth: 140 }}>
      <div style={{ color: '#8b8f9c', fontSize: 12 }}>{label}</div>
      <div style={{ color: '#fff', fontSize: 22, fontWeight: 600 }}>{value}</div>
    </div>
  );
}
