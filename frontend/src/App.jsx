import React, { useState } from 'react';
import NetworkPanel from './components/NetworkPanel.jsx';
import WebPanel from './components/WebPanel.jsx';
import RoadPanel from './components/RoadPanel.jsx';

const TABS = [
  { id: 'road', label: 'Road traffic', component: RoadPanel },
  { id: 'network', label: 'Network traffic', component: NetworkPanel },
  { id: 'web', label: 'Web traffic', component: WebPanel }
];

export default function App() {
  const [active, setActive] = useState('road');
  const Active = TABS.find((t) => t.id === active).component;

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', background: '#0f1117', color: '#fff', padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 4 }}>TrafficPulse</h1>
      <p style={{ color: '#8b8f9c', marginTop: 0, marginBottom: 24 }}>
        Real-time monitoring across road, network, and web traffic
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid #2a2d38' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            style={{
              background: 'none',
              border: 'none',
              padding: '10px 16px',
              color: active === tab.id ? '#fff' : '#8b8f9c',
              borderBottom: active === tab.id ? '2px solid #5b8def' : '2px solid transparent',
              cursor: 'pointer',
              fontSize: 14
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Active />
    </div>
  );
}
