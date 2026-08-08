import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useDroneStore } from '../store/droneStore';

const battColor = v => v > 60 ? '#00FF8C' : v > 30 ? '#FFB800' : '#FF3D5A';
const prioC = { high: '#FF3D5A', medium: '#FFB800', low: '#00FF8C' };

export default function Dashboard() {
  const { drones, missions, alerts, setTab, selectDrone } = useDroneStore();

  const active = drones.filter(d => d.status === 'active');

  const mockChart = Array.from({ length: 16 }, (_, i) => ({
    t: `${i * 5}m`,
    alt: 80 + Math.sin(i * 0.5) * 40,
    spd: 15 + Math.cos(i * 0.7) * 10
  }));

  const stats = [
    { l: 'TOTAL DRONES', v: drones.length,                                          c: '#00D4FF', i: '◇', sub: `${active.length} in flight` },
    { l: 'ACTIVE',       v: active.length,                                          c: '#00FF8C', i: '◉', sub: 'operational' },
    { l: 'MISSIONS',     v: missions.filter(m => m.status === 'in-progress').length, c: '#FFB800', i: '◎', sub: `${missions.filter(m => m.status === 'scheduled').length} scheduled` },
    { l: 'ALERTS',       v: alerts.filter(a => !a.read).length,                     c: '#FF3D5A', i: '◬', sub: 'unread' },
    { l: 'FLIGHT HRS',   v: `${Math.floor(drones.reduce((s, d) => s + d.flightTime, 0) / 60)}h`, c: '#9B5EFF', i: '◈', sub: 'total logged' },
  ];

  return (
    <div style={{ padding: 20, overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 16, color: '#E8F4FF', letterSpacing: 3 }}>
            OPERATIONS CENTER
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#3D6080', marginTop: 2 }}>
            REAL-TIME FLEET MONITORING ● {new Date().toDateString().toUpperCase()}
          </div>
        </div>
        <div style={{ padding: '5px 10px', border: '1px solid #00FF8C40', borderRadius: 4, fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#00FF8C', letterSpacing: 2, background: 'rgba(0,255,140,0.05)' }}>
          ALL SYSTEMS NOMINAL
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: 12 }}>
        {stats.map(s => (
          <div key={s.l} style={{ flex: 1, background: 'linear-gradient(135deg,#0A1520,#0D1E2E)', border: '1px solid #1A3050', borderRadius: 10, padding: '14px 16px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 10, left: 10, right: 5, height: 10, background: `linear-gradient(90deg,transparent,${s.c},transparent)` }} />
            <div style={{ fontSize: 18, marginBottom: 4 }}>{s.i}</div>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 24, color: s.c, fontWeight: 700, lineHeight: 1 }}>{s.v}</div>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: '#ebebeb', letterSpacing: 2, marginTop: 4 }}>{s.l}</div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#b57a97', marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: 14, flex: 1, minHeight: 0 }}>

        {/* Active Fleet */}
        <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #1A3050', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 9, color: '#7A9BB5', letterSpacing: 2 }}>ACTIVE FLEET</span>
            <button onClick={() => setTab('fleet')} style={{ background: 'none', border: 'none', color: '#3D6080', cursor: 'pointer', fontFamily: "'Share Tech Mono', monospace", fontSize: 9 }}>VIEW ALL →</button>
          </div>
          <div style={{ padding: 10, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
            {active.map(d => (
              <div key={d.id}
                onClick={() => { selectDrone(d); setTab('telemetry'); }}
                style={{ padding: '9px 11px', background: '#0D1E2E', borderRadius: 7, border: '1px solid #1A3050', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 10, color: '#00D4FF' }}>{d.id}</span>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#3D6080' }}>{d.name}</span>
                </div>
                <div style={{ display: 'flex', gap: 10, fontSize: 9, fontFamily: "'Share Tech Mono', monospace", color: '#7A9BB5', margin: '4px 0' }}>
                  <span>ALT: <span style={{ color: '#E8F4FF' }}>{Math.round(d.altitude)}m</span></span>
                  <span>SPD: <span style={{ color: '#E8F4FF' }}>{Math.round(d.speed)}km/h</span></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ flex: 1, height: 3, background: '#1A3050', borderRadius: 2 }}>
                    <div style={{ width: `${d.battery}%`, height: '100%', background: battColor(d.battery), borderRadius: 2, transition: 'width 0.5s' }} />
                  </div>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: battColor(d.battery) }}>{Math.round(d.battery)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Missions */}
        <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #1A3050', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 9, color: '#7A9BB5', letterSpacing: 2 }}>ACTIVE MISSIONS</span>
            <button onClick={() => setTab('missions')} style={{ background: 'none', border: 'none', color: '#3D6080', cursor: 'pointer', fontFamily: "'Share Tech Mono', monospace", fontSize: 9 }}>VIEW ALL →</button>
          </div>
          <div style={{ padding: 10, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 9 }}>
            {missions.filter(m => m.status === 'in-progress').map(m => (
              <div key={m.id} style={{ padding: '11px 13px', background: '#0D1E2E', borderRadius: 8, border: '1px solid #1A3050' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                  <span style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 13, color: '#E8F4FF', fontWeight: 600 }}>{m.name}</span>
                  <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, padding: '2px 6px', borderRadius: 3, color: prioC[m.priority], border: `1px solid ${prioC[m.priority]}40`, letterSpacing: 1 }}>
                    {m.priority.toUpperCase()}
                  </span>
                </div>
                <div style={{ height: 4, background: '#1A3050', borderRadius: 2, marginBottom: 5 }}>
                  <div style={{ width: `${m.progress}%`, height: '100%', background: 'linear-gradient(90deg,#00D4FF,#00FF8C)', borderRadius: 2, transition: 'width 1s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#3D6080' }}>
                  <span>{Math.round(m.progress)}% · {m.completed}/{m.waypoints} WPT</span>
                  {m.eta && <span>ETA {Math.round(m.eta)}min</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart */}
        <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #1A3050' }}>
            <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 9, color: '#7A9BB5', letterSpacing: 2 }}>ALTITUDE & SPEED</span>
          </div>
          <div style={{ padding: 14, flex: 1 }}>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={mockChart}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00D4FF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00FF8C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00FF8C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" tick={{ fill: '#3D6080', fontSize: 8, fontFamily: "'Share Tech Mono', monospace" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#3D6080', fontSize: 8 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#0D1E2E', border: '1px solid #1A3050', borderRadius: 6, fontFamily: "'Share Tech Mono', monospace", fontSize: 10 }} />
                <Area type="monotone" dataKey="alt" stroke="#00D4FF" fill="url(#ag)" strokeWidth={2} />
                <Area type="monotone" dataKey="spd" stroke="#00FF8C" fill="url(#sg)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 8 }}>
              {[['#00D4FF', 'Altitude'], ['#00FF8C', 'Speed'], ['#FFB800', 'Charging'], ['#FF3D5A', 'Maintenance']].map(([c, l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: c, boxShadow: `0 0 5px ${c}` }} />
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#7A9BB5' }}>{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}