import React, { useEffect } from 'react';
import { useDroneStore } from './store/droneStore';
import TitleBar  from './components/TitleBar';
import Sidebar   from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Fleet     from './pages/Fleet';
import Missions  from './pages/Missions';
import MapView   from './pages/MapView';
import Telemetry from './pages/Telemetry';
import Alerts    from './pages/Alerts';

const PAGES = { dashboard: Dashboard, fleet: Fleet, missions: Missions, map: MapView, telemetry: Telemetry, alerts: Alerts };

export default function App() {
  const { init, activeTab, loading } = useDroneStore();
  useEffect(() => { init(); }, []);

  const Page = PAGES[activeTab] || Dashboard;

  return (
    <div style={{ width:'100vw', height:'100vh', display:'flex', flexDirection:'column', background:'#030608', overflow:'hidden' }}>
      <TitleBar />
      <div style={{ flex:1, display:'flex', minHeight:0 }}>
        <Sidebar />
        <main style={{ flex:1, overflow:'hidden' }}>
          {loading
            ? <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', flexDirection:'column', gap:16 }}>
                <div style={{ width:40, height:40, border:'2px solid #1A3050', borderTop:'2px solid #00D4FF', borderRadius:'50%', animation:'rotate 1s linear infinite' }}/>
                <div style={{ fontFamily:'Orbitron,sans-serif', fontSize:11, color:'#3D6080', letterSpacing:3 }}>INITIALIZING...</div>
              </div>
            : <Page />
          }
        </main>
      </div>
    </div>
  );
}