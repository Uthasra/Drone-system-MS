import React, { useState, useEffect } from 'react';
import { useDroneStore } from '../store/droneStore';
import {
  AreaChart, Area,
  LineChart, Line,
  XAxis, YAxis, Tooltip,
  ResponsiveContainer,
} from 'recharts';

const battColor = v => v > 60 ? '#00FF8C' : v > 30 ? '#FFB800' : '#FF3D5A';
const sigColor  = v => v > 80 ? '#00FF8C' : v > 50 ? '#FFB800' : '#FF3D5A';

const MAX_HISTORY = 30;

export default function Telemetry() {
  const { drones, selectedDrone, selectDrone } = useDroneStore();
  const [history, setHistory] = useState({});

  const drone = selectedDrone
    ? drones.find(d => d.id === selectedDrone.id) || selectedDrone
    : drones[0];

  // Accumulate telemetry history per drone
  useEffect(() => {
    if (!drone) return;
    setHistory(prev => {
      const arr = prev[drone.id] || [];
      const entry = {
        t:   new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        alt: Math.round(drone.altitude),
        spd: Math.round(drone.speed),
        bat: Math.round(drone.battery),
        sig: Math.round(drone.signal),
      };
      return { ...prev, [drone.id]: [...arr.slice(-(MAX_HISTORY - 1)), entry] };
    });
  }, [drone?.altitude, drone?.speed, drone?.battery]);

  if (!drone) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#3D6080', fontFamily: "'Share Tech Mono', monospace" }}>
        NO DRONE SELECTED
      </div>
    );
  }

  const hist  = history[drone.id] || [];
  const bc    = battColor(drone.battery);
  const sc    = sigColor(drone.signal);

  return (
    <div style={{ padding: 24, overflowY: 'auto', height: '100%' }}>

      {/* Header + Drone Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 18, color: '#E8F4FF', letterSpacing: 3 }}>
            TELEMETRY
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#3D6080', marginTop: 2 }}>
            LIVE SENSOR DATA STREAM
          </div>
        </div>

        {/* Drone selector tabs */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {drones.map(d => (
            <button key={d.id} onClick={() => selectDrone(d)} style={{
              padding: '5px 10px',
              background: drone.id === d.id ? 'rgba(0,212,255,0.1)' : 'transparent',
              border: `1px solid ${drone.id === d.id ? '#00D4FF50' : '#1A3050'}`,
              borderRadius: 5,
              color: drone.id === d.id ? '#00D4FF' : '#3D6080',
              fontFamily: 'Orbitron, sans-serif', fontSize: 7, letterSpacing: 1, cursor: 'pointer',
            }}>
              {d.id}
            </button>
          ))}
        </div>
      </div>

      {/* Drone Info Bar */}
      <div style={{
        background: 'linear-gradient(135deg, #0A1520, #0D1E2E)',
        border: '1px solid #1A3050', borderRadius: 10,
        padding: '12px 18px', marginBottom: 14,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 13, color: '#00D4FF', letterSpacing: 2 }}>
            {drone.id}
          </div>
          <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 15, color: '#E8F4FF', fontWeight: 600 }}>
            {drone.name}
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#3D6080', marginTop: 1 }}>
            {drone.model}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          {[
            { l: 'STATUS',   v: drone.status.toUpperCase(), c: drone.status === 'active' ? '#00FF8C' : '#7A9BB5' },
            { l: 'MISSION',  v: drone.mission || 'NONE',    c: drone.mission ? '#00D4FF' : '#3D6080'             },
            { l: 'FLT TIME', v: `${Math.round(drone.flightTime)}min`, c: '#E8F4FF'                               },
          ].map(({ l, v, c }) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: '#3D6080', letterSpacing: 1, marginBottom: 3 }}>{l}</div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: c }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 11, marginBottom: 14 }}>
        {[
          { l: 'ALTITUDE', v: Math.round(drone.altitude), u: 'm',    c: '#00D4FF' },
          { l: 'SPEED',    v: Math.round(drone.speed),    u: 'km/h', c: '#9B5EFF' },
          { l: 'SIGNAL',   v: Math.round(drone.signal),   u: '%',    c: sc        },
          { l: 'BATTERY',  v: Math.round(drone.battery),  u: '%',    c: bc        },
        ].map(({ l, v, u, c }) => (
          <div key={l} style={{
            background: '#0A1520', border: '1px solid #1A3050',
            borderRadius: 10, padding: '12px 14px', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${c}, transparent)` }} />
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: '#3D6080', letterSpacing: 2, marginBottom: 6 }}>{l}</div>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 26, color: c, fontWeight: 700, lineHeight: 1 }}>{v}</div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#3D6080', marginTop: 3 }}>{u}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

        {/* Altitude Chart */}
        <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, padding: 14 }}>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#3D6080', letterSpacing: 2, marginBottom: 10 }}>
            ALTITUDE HISTORY
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={hist}>
              <defs>
                <linearGradient id="altGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00D4FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00D4FF" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <XAxis dataKey="t" tick={{ fill: '#3D6080', fontSize: 7, fontFamily: "'Share Tech Mono', monospace" }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: '#3D6080', fontSize: 7 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0D1E2E', border: '1px solid #1A3050', borderRadius: 6, fontFamily: "'Share Tech Mono', monospace", fontSize: 9 }} />
              <Area type="monotone" dataKey="alt" stroke="#00D4FF" fill="url(#altGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Speed Chart */}
        <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, padding: 14 }}>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#3D6080', letterSpacing: 2, marginBottom: 10 }}>
            SPEED HISTORY
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <LineChart data={hist}>
              <XAxis dataKey="t" tick={{ fill: '#3D6080', fontSize: 7, fontFamily: "'Share Tech Mono', monospace" }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: '#3D6080', fontSize: 7 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0D1E2E', border: '1px solid #1A3050', borderRadius: 6, fontFamily: "'Share Tech Mono', monospace", fontSize: 9 }} />
              <Line type="monotone" dataKey="spd" stroke="#9B5EFF" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Battery Chart */}
        <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, padding: 14 }}>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#3D6080', letterSpacing: 2, marginBottom: 10 }}>
            BATTERY DISCHARGE
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={hist}>
              <defs>
                <linearGradient id="batGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={bc} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={bc} stopOpacity={0}   />
                </linearGradient>
              </defs>
              <XAxis dataKey="t" tick={{ fill: '#3D6080', fontSize: 7, fontFamily: "'Share Tech Mono', monospace" }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis domain={[0, 100]} tick={{ fill: '#3D6080', fontSize: 7 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0D1E2E', border: '1px solid #1A3050', borderRadius: 6, fontFamily: "'Share Tech Mono', monospace", fontSize: 9 }} />
              <Area type="monotone" dataKey="bat" stroke={bc} fill="url(#batGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* GPS + Signal */}
        <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, padding: 14 }}>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#3D6080', letterSpacing: 2, marginBottom: 10 }}>
            GPS COORDINATES
          </div>

          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            {[
              { l: 'LATITUDE',  v: drone.lat.toFixed(6) },
              { l: 'LONGITUDE', v: drone.lng.toFixed(6) },
            ].map(({ l, v }) => (
              <div key={l} style={{ flex: 1, background: '#060D12', borderRadius: 6, padding: '9px 10px' }}>
                <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 6, color: '#3D6080', letterSpacing: 1, marginBottom: 3 }}>{l}</div>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#00FF8C' }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: '#3D6080', letterSpacing: 1, marginBottom: 6 }}>
            SIGNAL STRENGTH
          </div>
          <div style={{ height: 5, background: '#1A3050', borderRadius: 3 }}>
            <div style={{
              width: `${drone.signal}%`, height: '100%',
              background: `linear-gradient(90deg, ${sc}, ${sc}99)`,
              borderRadius: 3, transition: 'width 0.5s',
              boxShadow: `0 0 8px ${sc}50`,
            }} />
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: sc, marginTop: 4, textAlign: 'right' }}>
            {Math.round(drone.signal)}%
          </div>
        </div>

      </div>
    </div>
  );
}