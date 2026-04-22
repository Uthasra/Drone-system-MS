import { create } from 'zustand';
import { io } from 'socket.io-client';

const SERVER = 'http://localhost:3001';

export const useDroneStore = create((set, get) => ({
  drones: [],
  missions: [],
  alerts: [],
  stats: {},
  selectedDrone: null,
  activeTab: 'dashboard',
  socket: null,
  connected: false,
  loading: true,

  init: async () => {
    // Fetch initial data from REST API
    try {
      const [dRes, mRes, aRes, sRes] = await Promise.all([
        fetch(`${SERVER}/api/drones`),
        fetch(`${SERVER}/api/missions`),
        fetch(`${SERVER}/api/alerts`),
        fetch(`${SERVER}/api/stats`),
      ]);
      const [drones, missions, alerts, stats] = await Promise.all([
        dRes.json(), mRes.json(), aRes.json(), sRes.json()
      ]);
      set({ drones, missions, alerts, stats, loading: false });
    } catch (e) {
      console.error('Failed to load data', e);
      set({ loading: false });
    }

    // Connect to Socket.IO for live updates
    const socket = io(SERVER, { transports: ['websocket'] });
    socket.on('connect',    () => set({ connected: true }));
    socket.on('disconnect', () => set({ connected: false }));

    socket.on('telemetry', data => {
      set(s => ({ drones: s.drones.map(d => d.id === data.id ? { ...d, ...data } : d) }));
    });
    socket.on('drone-update', drone => {
      set(s => ({ drones: s.drones.map(d => d.id === drone.id ? drone : d) }));
    });
    socket.on('mission-update', data => {
      set(s => ({ missions: s.missions.map(m => m.id === data.id ? { ...m, ...data } : m) }));
    });
    socket.on('mission-complete', mission => {
      set(s => ({
        missions: s.missions.map(m => m.id === mission.id ? mission : m),
        alerts: [
          { id: `ALT-${Date.now()}`, type: 'info', message: `Mission ${mission.name} completed`, drone: mission.droneId, time: Date.now(), read: false },
          ...s.alerts
        ]
      }));
    });

    set({ socket });
  },

  sendCommand:    (droneId, action) => get().socket?.emit('command', { droneId, action }),
  selectDrone:    (drone) => set({ selectedDrone: drone }),
  setTab:         (tab)   => set({ activeTab: tab }),
  markAlertRead:  async (id) => {
    await fetch(`${SERVER}/api/alerts/${id}/read`, { method: 'PATCH' });
    set(s => ({ alerts: s.alerts.map(a => a.id === id ? { ...a, read: true } : a) }));
  },
}));