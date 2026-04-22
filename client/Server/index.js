const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// ── Drone data ──────────────────────────────────────────────
const drones = [
  { id:'DRN-001', name:'Alpha Hawk',    model:'DJI Mavic 3',   status:'active',      battery:87,  lat:7.209, lng:79.835, altitude:120, speed:18, mission:'Perimeter Scan',  signal:95,  flightTime:42, maxPayload:0.9 },
  { id:'DRN-002', name:'Beta Storm',    model:'Autel EVO II',  status:'active',      battery:61,  lat:7.215, lng:79.840, altitude:85,  speed:24, mission:'Delivery Route 7', signal:88,  flightTime:28, maxPayload:2.5 },
  { id:'DRN-003', name:'Gamma Eye',     model:'Skydio 2+',     status:'idle',        battery:100, lat:7.205, lng:79.850, altitude:0,   speed:0,  mission:null,               signal:100, flightTime:0,  maxPayload:1.5 },
  { id:'DRN-004', name:'Delta Wing',    model:'DJI Inspire 2', status:'charging',    battery:23,  lat:7.220, lng:79.825, altitude:0,   speed:0,  mission:null,               signal:0,   flightTime:0,  maxPayload:3.0 },
  { id:'DRN-005', name:'Echo Viper',    model:'Parrot Anafi',  status:'active',      battery:74,  lat:7.212, lng:79.860, altitude:200, speed:31, mission:'Aerial Survey',    signal:79,  flightTime:65, maxPayload:0.3 },
  { id:'DRN-006', name:'Foxtrot Blaze', model:'Yuneec H520',   status:'maintenance', battery:45,  lat:7.200, lng:79.845, altitude:0,   speed:0,  mission:null,               signal:0,   flightTime:0,  maxPayload:1.7 },
];

const missions = [
  { id:'MSN-001', name:'Perimeter Scan',   droneId:'DRN-001', status:'in-progress', progress:64, startTime:Date.now()-2520000, eta:18, waypoints:12, completed:8,  priority:'high'   },
  { id:'MSN-002', name:'Delivery Route 7', droneId:'DRN-002', status:'in-progress', progress:41, startTime:Date.now()-1680000, eta:24, waypoints:6,  completed:3,  priority:'medium' },
  { id:'MSN-003', name:'Aerial Survey',    droneId:'DRN-005', status:'in-progress', progress:88, startTime:Date.now()-3900000, eta:8,  waypoints:20, completed:18, priority:'low'    },
  { id:'MSN-004', name:'Night Patrol',     droneId:null,      status:'scheduled',   progress:0,  startTime:Date.now()+7200000, eta:null, waypoints:15, completed:0, priority:'high'  },
];

const alerts = [
  { id:'ALT-001', type:'warning', message:'DRN-004 battery critically low (23%)',   drone:'DRN-004', time:Date.now()-300000, read:false },
  { id:'ALT-002', type:'info',    message:'Mission MSN-003 approaching completion', drone:'DRN-005', time:Date.now()-600000, read:false },
  { id:'ALT-003', type:'error',   message:'DRN-006 scheduled maintenance required', drone:'DRN-006', time:Date.now()-900000, read:true  },
];

// ── REST endpoints ───────────────────────────────────────────
app.get('/api/drones',   (req, res) => res.json(drones));
app.get('/api/missions', (req, res) => res.json(missions));
app.get('/api/alerts',   (req, res) => res.json(alerts));
app.get('/api/stats',    (req, res) => res.json({
  totalDrones:       drones.length,
  activeDrones:      drones.filter(d => d.status === 'active').length,
  activeMissions:    missions.filter(m => m.status === 'in-progress').length,
  scheduledMissions: missions.filter(m => m.status === 'scheduled').length,
  unreadAlerts:      alerts.filter(a => !a.read).length,
  totalFlightTime:   drones.reduce((s, d) => s + d.flightTime, 0),
}));

app.patch('/api/drones/:id', (req, res) => {
  const idx = drones.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  Object.assign(drones[idx], req.body);
  io.emit('drone-update', drones[idx]);
  res.json(drones[idx]);
});

app.patch('/api/alerts/:id/read', (req, res) => {
  const alert = alerts.find(a => a.id === req.params.id);
  if (alert) alert.read = true;
  res.json({ ok: true });
});

// ── Socket.IO ────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.emit('init', { drones, missions, alerts });

  socket.on('command', ({ droneId, action }) => {
    const drone = drones.find(d => d.id === droneId);
    if (!drone) return;
    if (action === 'recall') { drone.status = 'idle'; drone.altitude = 0; drone.speed = 0; drone.mission = null; }
    if (action === 'launch') { drone.status = 'active'; drone.altitude = 50; drone.speed = 12; }
    io.emit('drone-update', drone);
  });

  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

// Telemetry simulation — fires every 2 seconds
setInterval(() => {
  drones.forEach(drone => {
    if (drone.status === 'active') {
      drone.battery   = Math.max(0, drone.battery - 0.05);
      drone.lat      += (Math.random() - 0.5) * 0.001;
      drone.lng      += (Math.random() - 0.5) * 0.001;
      drone.altitude += (Math.random() - 0.5) * 2;
      drone.speed     = Math.max(5, drone.speed + (Math.random() - 0.5) * 3);
      drone.flightTime += 0.033;
      drone.signal    = Math.max(60, Math.min(100, drone.signal + (Math.random() - 0.5) * 2));
      io.emit('telemetry', { id: drone.id, battery: drone.battery, lat: drone.lat, lng: drone.lng, altitude: drone.altitude, speed: drone.speed, signal: drone.signal, flightTime: drone.flightTime });
    }
    if (drone.status === 'charging') {
      drone.battery = Math.min(100, drone.battery + 0.3);
      if (drone.battery >= 100) drone.status = 'idle';
      io.emit('telemetry', { id: drone.id, battery: drone.battery, status: drone.status });
    }
  });

  missions.forEach(m => {
    if (m.status === 'in-progress') {
      m.progress = Math.min(100, m.progress + 0.1);
      if (m.eta) m.eta = Math.max(0, m.eta - 0.003);
      if (m.progress >= 100) { m.status = 'completed'; io.emit('mission-complete', m); }
      else io.emit('mission-update', { id: m.id, progress: m.progress, eta: m.eta });
    }
  });
}, 2000);

server.listen(3001, () => console.log('DroneOS Server running on port 3001'));