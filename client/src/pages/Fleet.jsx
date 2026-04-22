import React, { useState } from 'react';
import { useDroneStore } from '../store/droneStore';

const battColor = v => v > 60 ? '#00FF8C' : v > 30 ? '#FFB800' : '#FF3D5A';

const SC = {
  active:      { c: '#00FF8C', l: 'ACTIVE'      },
  idle:        { c: '#00D4FF', l: 'IDLE'         },
  charging:    { c: '#FFB800', l: 'CHARGING'     },
  maintenance: { c: '#FF3D5A', l: 'MAINTENANCE'  },
};

export default function Fleet() {
  const { drones, selectDrone, setTab, sendCommand } = useDroneStore();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = drones.filter(d =>
    (filter === 'all' || d.status === filter) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) ||
     d.id.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ padding: 20, overflowY: 'auto', height: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 16, color: '#E8F4FF', letterSpacing: 3 }}>
          FLEET REGISTRY
        </div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#3D6080', marginTop: 2 }}>
          {drones.length} UNITS ● {drones.filter(d => d.status === 'active').length} OPERATIONAL
        </div>
      </div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="SEARCH ID OR NAME..."
          style={{
            flex: 1, maxWidth: 240, padding: '7px 12px',
            background: '#0A1520', border: '1px solid #1A3050',
            borderRadius: 6, color: '#E8F4FF',
            fontFamily: "'Share Tech Mono', monospace", fontSize: 10, outline: 'none'
          }}
        />
        {['all', 'active', 'idle', 'charging', 'maintenance'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 12px',
            background: filter === f ? 'rgba(0,212,255,0.1)' : 'transparent',
            border: `1px solid ${filter === f ? '#00D4FF40' : '#1A3050'}`,
            borderRadius: 5,
            color: filter === f ? '#00D4FF' : '#3D6080',
            fontFamily: 'Orbitron, sans-serif', fontSize: 8, letterSpacing: 1, cursor: 'pointer'
          }}>
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Drone Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {filtered.map(d => {
          const sc = SC[d.status];
          return (
            <div key={d.id} style={{
              background: 'linear-gradient(135deg, #0A1520, #0D1E2E)',
              border: '1px solid #1A3050', borderRadius: 12, overflow: 'hidden'
            }}>

              {/* Card Header */}
              <div style={{
                padding: '12px 15px',
                background: `${sc.c}08`,
                borderBottom: '1px solid #1A3050',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 12, color: sc.c, letterSpacing: 2 }}>
                    {d.id}
                  </div>
                  <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 14, color: '#E8F4FF', fontWeight: 600 }}>
                    {d.name}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    padding: '2px 8px',
                    background: `${sc.c}20`,
                    border: `1px solid ${sc.c}40`,
                    borderRadius: 3,
                    fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: sc.c, letterSpacing: 2
                  }}>
                    {sc.l}
                  </div>
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#3D6080', marginTop: 3 }}>
                    {d.model}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: 14 }}>

                {/* Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
                  {[
                    ['ALT',  `${Math.round(d.altitude)}m`   ],
                    ['SPD',  `${Math.round(d.speed)}km/h`   ],
                    ['SIG',  `${Math.round(d.signal)}%`     ],
                    ['TIME', `${Math.round(d.flightTime)}min`],
                    ['PAY',  `${d.maxPayload}kg`             ],
                    ['LAT',  d.lat.toFixed(3)                ],
                  ].map(([l, v]) => (
                    <div key={l} style={{ background: '#060D12', borderRadius: 5, padding: '7px 9px' }}>
                      <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 6, color: '#3D6080', letterSpacing: 1, marginBottom: 2 }}>
                        {l}
                      </div>
                      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#E8F4FF' }}>
                        {v}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Battery Bar */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: '#3D6080', letterSpacing: 1 }}>
                      BATTERY
                    </span>
                    <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: battColor(d.battery) }}>
                      {Math.round(d.battery)}%
                    </span>
                  </div>
                  <div style={{ height: 5, background: '#1A3050', borderRadius: 3 }}>
                    <div style={{
                      width: `${d.battery}%`, height: '100%',
                      background: battColor(d.battery),
                      borderRadius: 3, transition: 'width 0.5s'
                    }} />
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: 7 }}>
                  <button
                    onClick={() => { selectDrone(d); setTab('telemetry'); }}
                    style={{
                      flex: 1, padding: '6px',
                      background: 'rgba(0,212,255,0.08)',
                      border: '1px solid rgba(0,212,255,0.3)',
                      borderRadius: 5, color: '#00D4FF',
                      fontFamily: 'Orbitron, sans-serif', fontSize: 7, letterSpacing: 1, cursor: 'pointer'
                    }}>
                    TELEMETRY
                  </button>

                  {d.status === 'active' && (
                    <button
                      onClick={() => sendCommand(d.id, 'recall')}
                      style={{
                        flex: 1, padding: '6px',
                        background: 'rgba(255,184,0,0.08)',
                        border: '1px solid rgba(255,184,0,0.3)',
                        borderRadius: 5, color: '#FFB800',
                        fontFamily: 'Orbitron, sans-serif', fontSize: 7, letterSpacing: 1, cursor: 'pointer'
                      }}>
                      RECALL
                    </button>
                  )}

                  {d.status === 'idle' && (
                    <button
                      onClick={() => sendCommand(d.id, 'launch')}
                      style={{
                        flex: 1, padding: '6px',
                        background: 'rgba(0,255,140,0.08)',
                        border: '1px solid rgba(0,255,140,0.3)',
                        borderRadius: 5, color: '#00FF8C',
                        fontFamily: 'Orbitron, sans-serif', fontSize: 7, letterSpacing: 1, cursor: 'pointer'
                      }}>
                      LAUNCH
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}