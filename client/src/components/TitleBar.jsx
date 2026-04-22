import React, { useState, useEffect } from 'react';
import { useDroneStore } from '../store/droneStore.js';

export default function TitleBar() {
  const { connected, alerts } = useDroneStore();
  const unread = alerts.filter(a => !a.read).length;
  const [time, setTime] = useState(new Date());
  const isElectron = !!window.electronAPI;

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const p = n => String(n).padStart(2, '0');
  const timeStr = `${p(time.getHours())}:${p(time.getMinutes())}:${p(time.getSeconds())}`;

  return (
    <div style={{ height:44, background:'linear-gradient(90deg,#050A0F,#0A1520,#050A0F)', borderBottom:'1px solid #1A3050', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 16px', WebkitAppRegion:'drag', flexShrink:0 }}>
      {/* Logo */}
      <div style={{ display:'flex', alignItems:'center', gap:10, WebkitAppRegion:'no-drag' }}>
        <span style={{ fontFamily:'Orbitron,sans-serif', fontSize:13, color:'#00D4FF', letterSpacing:3, fontWeight:700 }}>DRONEOS</span>
        <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:'#3D6080' }}>FLEET MANAGEMENT v1.0</span>
      </div>

      {/* Center status */}
      <div style={{ display:'flex', alignItems:'center', gap:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <div style={{ width:7, height:7, borderRadius:'50%', background:connected?'#00FF8C':'#FF3D5A', boxShadow:`0 0 8px ${connected?'#00FF8C':'#FF3D5A'}`, animation:'pulse-glow 2s infinite' }}/>
          <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:connected?'#00FF8C':'#FF3D5A' }}>{connected?'CONNECTED':'OFFLINE'}</span>
        </div>
        {unread > 0 && <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:'#FFB800' }}>⚠ {unread} ALERTS</span>}
        <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:'#7A9BB5', letterSpacing:2 }}>{timeStr}</span>
      </div>

      {/* Electron window controls */}
      {isElectron && (
        <div style={{ display:'flex', gap:8, WebkitAppRegion:'no-drag' }}>
          {[
            { action:'minimize', color:'#FFB800', symbol:'─' },
            { action:'maximize', color:'#00FF8C', symbol:'□' },
            { action:'close',    color:'#FF3D5A', symbol:'✕' },
          ].map(({ action, color, symbol }) => (
            <button key={action} onClick={() => {
              if (action === 'minimize') window.electronAPI.minimizeWindow();
              if (action === 'maximize') window.electronAPI.maximizeWindow();
              if (action === 'close')    window.electronAPI.closeWindow();
            }} style={{ width:28, height:20, background:'transparent', border:`1px solid ${color}30`, borderRadius:3, color, fontSize:11, cursor:'pointer' }}>
              {symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}