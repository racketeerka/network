
import { useMemo, useState } from 'react';
import NetworkDiagram from './features/network/NetworkDiagram';
import Sidebar from './features/network/Sidebar';
import { buildings, computeStats } from './features/network/data';
import type { DiagramOptions, Selection } from './features/network/types';
import './App.css';

function App() {
  const [options, setOptions] = useState<DiagramOptions>({
    showConnections: true,
    showLabels: true,
    highlightPath: false,
    animate: true,
    showFomau: false,
    showDistances: false,
  });

  const [selected, setSelected] = useState<Selection>(null);
  const stats = useMemo(() => computeStats(buildings), []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <div className="logo-dot">
            <span className="logo-inner" />
          </div>
          <div className="brand-text">
            <h1>Ethernet LAN Designer</h1>
            <div className="subtitle">
              10BASE-FL · IEEE 802.3 · Лаб. работа №12-13 · Вариант 20
            </div>
          </div>
        </div>

        <div className="quick-stats">
          <Stat label="ПК" value={stats.totalPCs} accent="blue" />
          <Stat label="HUB" value={stats.hubs} accent="green" />
          <Stat label="SWITCH" value={stats.switches} accent="amber" />
          <Stat
            label="ОПТ. КАБЕЛЬ"
            value={`${stats.totalFiberM} м`}
            accent="red"
          />
        </div>
      </header>

      <div className="app-body">
        <main className="diagram-wrap">
          <div className="diagram-inner">
            <NetworkDiagram
              options={options}
              selected={selected}
              onSelect={setSelected}
            />
          </div>
          <div className="diagram-hud">
            <div className="hud-left">
              <span className="hud-dot blue" />
              Вариант 20 · 74 ПК · 6 этажей · 2 здания
            </div>
            <div className="hud-right">
              L1 = 1000 м · D1=18 · D2=42 · L11=10 · L12=6 · L21=6 · L22=10
            </div>
          </div>
        </main>
        <Sidebar
          options={options}
          setOptions={setOptions}
          stats={stats}
          selected={selected}
          onClearSelection={() => setSelected(null)}
        />
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: 'blue' | 'green' | 'amber' | 'red';
}) {
  return (
    <div className={`stat stat-${accent}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default App;
