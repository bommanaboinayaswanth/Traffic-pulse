import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { socket, BACKEND_BASE } from '../socket';

const MAX_POINTS = 40;

export default function WebPanel() {
  const [data, setData] = useState([]);
  const [active, setActive] = useState(0);
  const [pageViews, setPageViews] = useState(0);

  useEffect(() => {
    function onUpdate(payload) {
      setActive(payload.activeSessions);
      setPageViews(payload.pageViewsLastMinute);
      setData((prev) =>
        [
          ...prev,
          {
            time: new Date(payload.timestamp).toLocaleTimeString(),
            active: payload.activeSessions,
            views: payload.pageViewsLastMinute
          }
        ].slice(-MAX_POINTS)
      );
    }

    socket.on('web-traffic', onUpdate);
    socket.on('web-traffic-heartbeat', onUpdate);
    return () => {
      socket.off('web-traffic', onUpdate);
      socket.off('web-traffic-heartbeat', onUpdate);
    };
  }, []);

  const beaconSnippet = `<script src="${BACKEND_BASE}/beacon.js" data-backend="${BACKEND_BASE}"></script>`;

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
        <Stat label="Active sessions" value={active} />
        <Stat label="Page views (last min)" value={pageViews} />
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2d38" />
          <XAxis dataKey="time" stroke="#8b8f9c" fontSize={11} />
          <YAxis stroke="#8b8f9c" fontSize={11} allowDecimals={false} />
          <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2a2d38' }} />
          <Line type="monotone" dataKey="active" stroke="#5b8def" name="Active sessions" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="views" stroke="#e0c341" name="Page views" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ marginTop: 16, background: '#1a1d27', padding: 16, borderRadius: 8 }}>
        <div style={{ color: '#8b8f9c', fontSize: 12, marginBottom: 8 }}>
          Embed this on any page to track its visits:
        </div>
        <code style={{ color: '#3ddc97', fontSize: 12, wordBreak: 'break-all' }}>{beaconSnippet}</code>
      </div>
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
