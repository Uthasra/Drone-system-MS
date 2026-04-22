import React from 'react';
import { useDroneStore } from '../store/droneStore';

const statusColor = {
  'in-progress': '#00D4FF',
  completed:     '#00FF8C',
  scheduled:     '#FFB800',
  failed:        '#FF3D5A',
};

const prioColor = {
  high:   '#FF3D5A',
  medium: '#FFB800',
  low:    '#00FF8C',
};

function timeAgo(ms) {
  const s = Math.floor((Date.now() - ms) / 1000);
  if (s < 60)   return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export default function Missions() {
  const { missions, drones } = useDroneStore();

  const getDrone = id => drones.find(d => d.id === id);

  return (
    <div style={{ padding: 24, overflowY: 'auto', height: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 18, color: '#E8F4FF', letterSpacing: 3 }}>
          MISSION CONTROL
        </div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#3D6080', marginTop: 2 }}>
          {missions.filter(m => m.status === 'in-progress').length} ACTIVE ●{' '}
          {missions.filter(m => m.status === 'scheduled').length} SCHEDULED ●{' '}
          {missions.filter(m => m.status === 'completed').length} COMPLETED
        </div>
      </div>

      {/* Mission Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {missions.map(m => {
          const drone = getDrone(m.droneId);
          const color = statusColor[m.status] || '#7A9BB5';
          const pColor = prioColor[m.priority] || '#7A9BB5';

          return (
            <div key={m.id} style={{
              background: 'linear-gradient(135deg, #0A1520 0%, #0D1E2E 100%)',
              border: '1px solid #1A3050',
              borderRadius: 12,
              overflow: 'hidden',
            }}>
              {/* Top color bar */}
              <div style={{ height: 3, background: `linear-gradient(90deg, ${color}, transparent)` }} />

              <div style={{ padding: '16px 20px' }}>

                {/* Top Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div>
                    {/* Badges */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 8, color: '#3D6080', letterSpacing: 2 }}>
                        {m.id}
                      </span>
                      <div style={{
                        padding: '2px 8px',
                        background: `${color}15`,
                        border: `1px solid ${color}40`,
                        borderRadius: 3,
                        fontFamily: 'Orbitron, sans-serif', fontSize: 7, color, letterSpacing: 1,
                      }}>
                        {m.status.toUpperCase().replace('-', ' ')}
                      </div>
                      <div style={{
                        padding: '2px 8px',
                        background: `${pColor}10`,
                        border: `1px solid ${pColor}40`,
                        borderRadius: 3,
                        fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: pColor, letterSpacing: 1,
                      }}>
                        {m.priority.toUpperCase()}
                      </div>
                    </div>

                    {/* Mission Name */}
                    <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 18, color: '#E8F4FF', fontWeight: 700 }}>
                      {m.name}
                    </div>
                  </div>

                  {/* Drone Info */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#00D4FF' }}>
                      {drone ? drone.id : 'UNASSIGNED'}
                    </div>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#3D6080', marginTop: 2 }}>
                      {drone ? drone.name : 'No drone'}
                    </div>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#2A4A65', marginTop: 2 }}>
                      {timeAgo(m.startTime)}
                    </div>
                  </div>
                </div>

                {/* Progress Bar (only for in-progress) */}
                {m.status === 'in-progress' && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#7A9BB5' }}>
                        WAYPOINTS: {m.completed}/{m.waypoints}
                      </span>
                      <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color }}>
                        {Math.round(m.progress)}%
                      </span>
                    </div>
                    <div style={{ height: 6, background: '#1A3050', borderRadius: 3 }}>
                      <div style={{
                        width: `${m.progress}%`,
                        height: '100%',
                        background: `linear-gradient(90deg, ${color}, ${color}99)`,
                        borderRadius: 3,
                        transition: 'width 1s',
                        boxShadow: `0 0 8px ${color}50`,
                      }} />
                    </div>
                  </div>
                )}

                {/* Stats Row */}
                <div style={{ display: 'flex', gap: 20 }}>
                  {[
                    { l: 'WAYPOINTS',  v: m.waypoints  },
                    { l: 'COMPLETED',  v: m.completed  },
                    m.eta != null && { l: 'ETA',      v: `${Math.round(m.eta)}min` },
                    drone         && { l: 'BATTERY',  v: `${Math.round(drone.battery)}%` },
                  ].filter(Boolean).map(({ l, v }) => (
                    <div key={l}>
                      <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: '#3D6080', letterSpacing: 1 }}>
                        {l}
                      </div>
                      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 13, color: '#E8F4FF', marginTop: 2 }}>
                        {v}
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}