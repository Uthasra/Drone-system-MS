import React, { useState, useEffect } from 'react';
import { useDroneStore } from '../store/droneStore';

const sC = {
  active:      '#00FF8C',
  idle:        '#00D4FF',
  charging:    '#FFB800',
  maintenance: '#FF3D5A',
};

export default function MapView() {
  const { drones, selectDrone, setTab } = useDroneStore();
  const [hovered, setHovered] = useState(null);
  const [tick, setTick]       = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick(p => p + 1), 800);
    return () => clearInterval(t);
  }, []);

  const lats = drones.map(d => d.lat);
  const lngs = drones.map(d => d.lng);
  const mnLat = Math.min(...lats) - 0.015;
  const mxLat = Math.max(...lats) + 0.015;
  const mnLng = Math.min(...lngs) - 0.015;
  const mxLng = Math.max(...lngs) + 0.015;

  const toX = lng => ((lng - mnLng) / (mxLng - mnLng)) * 660 + 70;
  const toY = lat => (1 - (lat - mnLat) / (mxLat - mnLat)) * 450 + 60;

  return (
    <div style={{ padding: 20, height: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Header */}
      <div>
        <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 16, color: '#E8F4FF', letterSpacing: 3 }}>
          TACTICAL MAP
        </div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#3D6080', marginTop: 2 }}>
          REAL-TIME POSITIONS ● NEGOMBO SECTOR
        </div>
      </div>

      {/* Map + Side Panel */}
      <div style={{ flex: 1, display: 'flex', gap: 14, minHeight: 0 }}>

        {/* Map Canvas */}
        <div style={{ flex: 1, background: '#0A1520', border: '1px solid #1A3050', borderRadius: 12, position: 'relative', overflow: 'hidden' }}>

          {/* Grid Lines */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.1 }}>
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i}>
                <line x1={`${i * 11}%`} y1="0"   x2={`${i * 11}%`} y2="100%" stroke="#00D4FF" strokeWidth="0.5" />
                <line x1="0"   y1={`${i * 11}%`} x2="100%" y2={`${i * 11}%`} stroke="#00D4FF" strokeWidth="0.5" />
              </g>
            ))}
          </svg>

          {/* Drone SVG Layer */}
          <svg width="100%" height="100%" viewBox="0 0 800 580" style={{ position: 'absolute', inset: 0 }}>

            {/* Dashed connection lines between active drones */}
            {drones.filter(d => d.status === 'active').map((d, i, arr) => {
              if (i === 0) return null;
              const p = arr[i - 1];
              return (
                <line
                  key={`l${d.id}`}
                  x1={toX(p.lng)} y1={toY(p.lat)}
                  x2={toX(d.lng)} y2={toY(d.lat)}
                  stroke="#00D4FF" strokeWidth="0.5"
                  strokeOpacity="0.2" strokeDasharray="4,4"
                />
              );
            })}

            {/* Drone Markers */}
            {drones.map(d => {
              const x   = toX(d.lng);
              const y   = toY(d.lat);
              const c   = sC[d.status];
              const isH = hovered?.id === d.id;

              return (
                <g
                  key={d.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => { selectDrone(d); setTab('telemetry'); }}
                  onMouseEnter={() => setHovered(d)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* Pulse rings for active drones */}
                  {d.status === 'active' && (
                    <>
                      <circle
                        cx={x} cy={y}
                        r={16 + (tick % 3) * 5}
                        fill="none" stroke={c} strokeWidth="0.5"
                        opacity={Math.max(0, 0.5 - (tick % 3) * 0.15)}
                      />
                      <circle
                        cx={x} cy={y}
                        r={24 + (tick % 3) * 7}
                        fill="none" stroke={c} strokeWidth="0.3"
                        opacity={Math.max(0, 0.25 - (tick % 3) * 0.08)}
                      />
                    </>
                  )}

                  {/* Coverage area circle */}
                  <circle
                    cx={x} cy={y}
                    r={isH ? 28 : 18}
                    fill={c} fillOpacity="0.07"
                    stroke={c} strokeWidth="0.5" strokeOpacity="0.4"
                  />

                  {/* Drone shape */}
                  <polygon
                    points={`${x},${y - 7} ${x + 5},${y + 4} ${x},${y + 2} ${x - 5},${y + 4}`}
                    fill={c}
                    fillOpacity={d.status === 'active' ? 0.9 : 0.5}
                    stroke={c} strokeWidth="0.5"
                  />

                  {/* Center dot */}
                  <circle cx={x} cy={y} r={2.5} fill={c} />

                  {/* Label background */}
                  <rect
                    x={x + 10} y={y - 15}
                    width={48} height={21} rx={3}
                    fill="#0D1E2E"
                    stroke={c} strokeWidth="0.5" strokeOpacity="0.6"
                    opacity={isH ? 1 : 0.85}
                  />

                  {/* Drone ID */}
                  <text
                    x={x + 12} y={y - 5}
                    fill={c} fontSize="7"
                    fontFamily="Orbitron, monospace"
                    letterSpacing="1"
                  >
                    {d.id}
                  </text>

                  {/* Altitude + Speed */}
                  <text
                    x={x + 12} y={y + 4}
                    fill="#7A9BB5" fontSize="6"
                    fontFamily="'Share Tech Mono', monospace"
                  >
                    {Math.round(d.altitude)}m · {Math.round(d.speed)}km/h
                  </text>
                </g>
              );
            })}

            {/* Base marker */}
            <g>
              <polygon points="400,28 410,48 390,48" fill="none" stroke="#9B5EFF" strokeWidth="1.5" />
              <text
                x="400" y="62"
                fill="#9B5EFF" fontSize="7"
                fontFamily="Orbitron, monospace"
                textAnchor="middle" letterSpacing="1"
              >
                BASE
              </text>
            </g>

          </svg>

          {/* Hover Tooltip */}
          {hovered && (
            <div style={{
              position: 'absolute', bottom: 16, left: 16,
              background: 'rgba(13,30,46,0.96)',
              border: `1px solid ${sC[hovered.status]}40`,
              borderRadius: 8, padding: '10px 13px',
              pointerEvents: 'none',
            }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 10, color: sC[hovered.status], marginBottom: 4 }}>
                {hovered.id} — {hovered.name}
              </div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#7A9BB5', display: 'flex', gap: 12 }}>
                <span>ALT: <span style={{ color: '#E8F4FF' }}>{Math.round(hovered.altitude)}m</span></span>
                <span>SPD: <span style={{ color: '#E8F4FF' }}>{Math.round(hovered.speed)}km/h</span></span>
                <span>BAT: <span style={{ color: '#E8F4FF' }}>{Math.round(hovered.battery)}%</span></span>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel */}
        <div style={{ width: 170, display: 'flex', flexDirection: 'column', gap: 10 }}>

          {/* Legend */}
          <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, padding: 12 }}>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#3D6080', letterSpacing: 2, marginBottom: 10 }}>
              LEGEND
            </div>
            {Object.entries(sC).map(([s, c]) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                <div style={{ width: 9, height: 9, borderRadius: '50%', background: c, boxShadow: `0 0 5px ${c}` }} />
                <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#7A9BB5', textTransform: 'uppercase', flex: 1 }}>
                  {s}
                </span>
                <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 10, color: c }}>
                  {drones.filter(d => d.status === s).length}
                </span>
              </div>
            ))}
          </div>

          {/* Units List */}
          <div style={{ background: '#0A1520', border: '1px solid #1A3050', borderRadius: 10, padding: 12, flex: 1, overflowY: 'auto' }}>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#3D6080', letterSpacing: 2, marginBottom: 10 }}>
              UNITS
            </div>
            {drones.map(d => (
              <div
                key={d.id}
                onClick={() => { selectDrone(d); setTab('telemetry'); }}
                style={{ padding: '7px 9px', background: '#0D1E2E', border: '1px solid #1A3050', borderRadius: 6, marginBottom: 5, cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: sC[d.status] }}>
                    {d.id}
                  </span>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: sC[d.status], boxShadow: `0 0 4px ${sC[d.status]}` }} />
                </div>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 8, color: '#3D6080', marginTop: 1 }}>
                  {d.name}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}