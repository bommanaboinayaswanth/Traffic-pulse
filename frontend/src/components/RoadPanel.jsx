import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { socket, BACKEND_BASE } from '../socket';

const MAX_POINTS = 40;

export default function RoadPanel() {
  const [data, setData] = useState([]);
  const [latest, setLatest] = useState(null);

  useEffect(() => {
    fetch(`${BACKEND_BASE}/api/history/road`)
      .then((r) => r.json())
      .then((history) =>
        setData(
          history.map((s) => ({
            time: new Date(s.timestamp).toLocaleTimeString(),
            speed: s.currentSpeed,
            congestion: s.congestionPercent
          }))
        )
      )
      .catch(() => {});

    function onSample(sample) {
      setLatest(sample);
      setData((prev) =>
        [
          ...prev,
          {
            time: new Date(sample.timestamp).toLocaleTimeString(),
            speed: sample.currentSpeed,
            congestion: sample.congestionPercent
          }
        ].slice(-MAX_POINTS)
      );
    }

    socket.on('road-traffic', onSample);
    return () => socket.off('road-traffic', onSample);
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
        <Stat label="Location" value={latest ? latest.label : '—'} />
        <Stat label="Current speed" value={latest ? `${latest.currentSpeed} km/h` : '—'} />
        <Stat label="Congestion" value={latest ? `${latest.congestionPercent}%` : '—'} />
        <Stat label="Data source" value={latest ? latest.source : '—'} />
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2d38" />
          <XAxis dataKey="time" stroke="#8b8f9c" fontSize={11} />
          <YAxis stroke="#8b8f9c" fontSize={11} />
          <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2a2d38' }} />
          <Line type="monotone" dataKey="speed" stroke="#3ddc97" name="Speed (km/h)" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="congestion" stroke="#ff7a5c" name="Congestion %" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
      {latest && latest.source === 'simulated' && (
        <div style={{ marginTop: 16, color: '#8b8f9c', fontSize: 13 }}>
          Running on the built-in simulator. Set TOMTOM_API_KEY in the backend .env for live data.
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
