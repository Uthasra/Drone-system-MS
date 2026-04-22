import React from 'react';
import { useDroneStore } from '../store/droneStore';

const typeConfig = {
  error:   { color: '#FF3D5A', icon: '◬', label: 'ERROR'   },
  warning: { color: '#FFB800', icon: '◇', label: 'WARNING' },
  info:    { color: '#00D4FF', icon: '◈', label: 'INFO'    },
  success: { color: '#00FF8C', icon: '◉', label: 'SUCCESS' },
};

function timeAgo(ms) {
  const s = Math.floor((Date.now() - ms) / 1000);
  if (s < 60)   return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export default function Alerts() {
  const { alerts, markAlertRead } = useDroneStore();

  const unread = alerts.filter(a => !a.read);
  const read   = alerts.filter(a =>  a.read);

  return (
    <div style={{ padding: 24, overflowY: 'auto', height: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 18, color: '#E8F4FF', letterSpacing: 3 }}>
          SYSTEM ALERTS
        </div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#3D6080', marginTop: 2 }}>
          {unread.length} UNREAD ● {alerts.length} TOTAL
        </div>
      </div>

      {/* Unread Alerts */}
      {unread.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 9, color: '#FF3D5A', letterSpacing: 3, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#FF3D5A', animation: 'blink 1s infinite' }} />
            UNREAD ALERTS
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {unread.map(alert => {
              const tc = typeConfig[alert.type] || typeConfig.info;
              return (
                <div key={alert.id} style={{
                  background: `linear-gradient(135deg, ${tc.color}08, #0D1E2E)`,
                  border: `1px solid ${tc.color}30`,
                  borderRadius: 10,
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                }}>
                  {/* Icon */}
                  <div style={{
                    width: 40, height: 40, borderRadius: 8,
                    background: `${tc.color}15`,
                    border: `1px solid ${tc.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, color: tc.color, flexShrink: 0,
                  }}>
                    {tc.icon}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{
                        fontFamily: 'Orbitron, sans-serif', fontSize: 8,
                        color: tc.color, letterSpacing: 2,
                        padding: '2px 7px',
                        border: `1px solid ${tc.color}40`,
                        borderRadius: 3,
                        background: `${tc.color}10`,
                      }}>
                        {tc.label}
                      </span>
                      {alert.drone && (
                        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#3D6080' }}>
                          {alert.drone}
                        </span>
                      )}
                    </div>
                    <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 14, color: '#E8F4FF', fontWeight: 500 }}>
                      {alert.message}
                    </div>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#3D6080', marginTop: 4 }}>
                      {timeAgo(alert.time)}
                    </div>
                  </div>

                  {/* Dismiss Button */}
                  <button
                    onClick={() => markAlertRead(alert.id)}
                    style={{
                      padding: '6px 14px',
                      background: 'transparent',
                      border: `1px solid ${tc.color}40`,
                      borderRadius: 5,
                      color: tc.color,
                      fontFamily: 'Orbitron, sans-serif',
                      fontSize: 8,
                      letterSpacing: 1,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => e.target.style.background = `${tc.color}15`}
                    onMouseLeave={e => e.target.style.background = 'transparent'}
                  >
                    DISMISS
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Read Alerts */}
      {read.length > 0 && (
        <div>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 9, color: '#3D6080', letterSpacing: 3, marginBottom: 10 }}>
            READ ALERTS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {read.map(alert => {
              const tc = typeConfig[alert.type] || typeConfig.info;
              return (
                <div key={alert.id} style={{
                  background: '#0A1520',
                  border: '1px solid #1A3050',
                  borderRadius: 8,
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  opacity: 0.6,
                }}>
                  <span style={{ color: '#3D6080', fontSize: 14 }}>{tc.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 13, color: '#7A9BB5' }}>
                      {alert.message}
                    </div>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#2A4A65', marginTop: 2 }}>
                      {timeAgo(alert.time)}
                    </div>
                  </div>
                  <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 7, color: '#2A4A65', letterSpacing: 1 }}>
                    READ
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {alerts.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60%', gap: 12 }}>
          <div style={{ fontSize: 48, opacity: 0.2 }}>◉</div>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 11, color: '#3D6080', letterSpacing: 3 }}>ALL CLEAR</div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#2A4A65' }}>No active alerts</div>
        </div>
      )}

    </div>
  );
}