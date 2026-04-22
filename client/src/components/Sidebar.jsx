import React from 'react';
import { useDroneStore } from '../store/droneStore';

const NAV = [
  { id:'dashboard', icon:'◈', label:'DASH'   },
  { id:'fleet',     icon:'◇', label:'FLEET'  },
  { id:'missions',  icon:'◎', label:'OPS'    },
  { id:'map',       icon:'⬡', label:'MAP'    },
  { id:'telemetry', icon:'◉', label:'TELEM'  },
  { id:'alerts',    icon:'◬', label:'ALERTS' },
];

export default function Sidebar() {
  const { activeTab, setTab, alerts, drones } = useDroneStore();
  const unread = alerts.filter(a => !a.read).length;
  const activeCount = drones.filter(d => d.status === 'active').length;

  return (
    <div style={{ width:64, background:'linear-gradient(180deg,#060D12,#050A0F)', borderRight:'1px solid #1A3050', display:'flex', flexDirection:'column', alignItems:'center', padding:'12px 0', gap:2 }}>
      {NAV.map(n => {
        const on = activeTab === n.id;
        const badge = n.id === 'alerts' ? unread : n.id === 'fleet' ? activeCount : 0;
        return (
          <button key={n.id} onClick={() => setTab(n.id)} title={n.label}
            style={{ width:48, height:48, background:on?'rgba(0,212,255,0.08)':'transparent', border:`1px solid ${on?'rgba(0,212,255,0.3)':'transparent'}`, borderRadius:8, cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:2, position:'relative' }}>
            <span style={{ fontSize:16, color:on?'#00D4FF':'#3D6080' }}>{n.icon}</span>
            <span style={{ fontFamily:'Orbitron,sans-serif', fontSize:6, color:on?'#00D4FF':'#2A4A65', letterSpacing:1 }}>{n.label}</span>
            {badge > 0 && (
              <div style={{ position:'absolute', top:5, right:5, width:13, height:13, background:n.id==='alerts'?'#FF3D5A':'#00FF8C', borderRadius:'50%', fontSize:7, color:'#000', fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>
                {badge}
              </div>
            )}
            {on && <div style={{ position:'absolute', right:-1, top:'50%', transform:'translateY(-50%)', width:3, height:22, background:'#00D4FF', borderRadius:'2px 0 0 2px', boxShadow:'0 0 8px #00D4FF' }}/>}
          </button>
        );
      })}
      <div style={{ flex:1 }}/>
      <div style={{ width:5, height:5, borderRadius:'50%', background:'#00FF8C', boxShadow:'0 0 6px #00FF8C', marginBottom:8 }}/>
    </div>
  );
}