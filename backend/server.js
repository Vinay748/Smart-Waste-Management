const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const path = require('path');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/waste_management', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('✅ MongoDB Connected - Database: waste_management');
  console.log('📊 Collections: vehicles (8), dustbins (16), reports, users');
}).catch(err => {
  console.log('❌ MongoDB Connection Error:', err.message);
  process.exit(1);
});

// Routes
app.use('/api/reports', require('./routes/report'));
app.use('/api/vehicles', require('./routes/vehicle'));
app.use('/api/dustbins', require('./routes/dustbin'));
app.use('/api/auth', require('./routes/auth'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: '✅ Server Running',
    timestamp: new Date(),
    database: 'MongoDB Connected',
    location: 'Dehradun',
    vehicles: 8,
    dustbins: 16
  });
});

// API Documentation
app.get('/api', (req, res) => {
  res.json({
    title: 'Dehradun Smart Waste Management API',
    version: '1.0.0',
    endpoints: {
      reports: ['/api/reports/submit', '/api/reports', '/api/reports/track/:id'],
      vehicles: ['/api/vehicles', '/api/vehicles/:id'],
      dustbins: ['/api/dustbins', '/api/dustbins/:id'],
      auth: ['/api/auth/login', '/api/auth/register']
    },
    city: 'Dehradun, Uttarakhand',
    coordinates: { center: '28.6139°N, 77.2090°E', zoom: 13 }
  });
});

// Real-time Socket.IO Events
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);

  socket.on('vehicle-location', (data) => {
    io.emit('vehicle-update', { ...data, timestamp: new Date() });
  });

  socket.on('report-submitted', (data) => {
    io.emit('new-report', { ...data, timestamp: new Date() });
  });

  socket.on('report-status', (data) => {
    io.emit('report-update', { ...data, timestamp: new Date() });
  });

  socket.on('driver-assigned', (data) => {
    io.emit('assignment-update', { ...data, timestamp: new Date() });
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 WebSocket ready for real-time updates`);
  console.log(`🗺️  Dehradun coordinates: 28.6139°N, 77.2090°E`);
  console.log(`🚛 Vehicles: 8 (UK-07-AB-0001 to 0008)`);
  console.log(`🗑️  Dustbins: 16 (DB-DLH-001 to 016)`);
  console.log(`🗄️  Database: waste_management\n`);
});

// Error handling
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});

module.exports = { app, io, server };
