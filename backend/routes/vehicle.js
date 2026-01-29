const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Vehicle Schema
const vehicleSchema = new mongoose.Schema({
  vehicleNumber: { type: String, unique: true, required: true },
  driverName: { type: String, required: true },
  driverPhone: String,
  status: { type: String, default: 'available' },
  currentLocation: {
    lat: { type: Number, default: 28.6139 },
    lng: { type: Number, default: 77.2090 }
  },
  currentTask: {
    reportId: String,
    destination: { lat: Number, lng: Number },
    status: String,
    assignedAt: Date
  },
  totalTrips: { type: Number, default: 0 },
  completedTrips: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

// ✅ ALL 8 VEHICLES WITH UK-07 REGISTRATION - DEHRADUN
const DEHRADUN_VEHICLES = [
  {
    vehicleNumber: 'UK-07-AB-0001',
    driverName: 'Raj Kumar Singh',
    driverPhone: '9876543210',
    currentLocation: { lat: 28.6139, lng: 77.2090 },
    status: 'available'
  },
  {
    vehicleNumber: 'UK-07-AB-0002',
    driverName: 'Amit Singh Negi',
    driverPhone: '9876543211',
    currentLocation: { lat: 28.6150, lng: 77.2100 },
    status: 'available'
  },
  {
    vehicleNumber: 'UK-07-AB-0003',
    driverName: 'Vikram Patel Mehta',
    driverPhone: '9876543212',
    currentLocation: { lat: 28.6100, lng: 77.2050 },
    status: 'available'
  },
  {
    vehicleNumber: 'UK-07-AB-0004',
    driverName: 'Suresh Kumar Joshi',
    driverPhone: '9876543213',
    currentLocation: { lat: 28.6200, lng: 77.2150 },
    status: 'available'
  },
  {
    vehicleNumber: 'UK-07-AB-0005',
    driverName: 'Arjun Sharma Nain',
    driverPhone: '9876543214',
    currentLocation: { lat: 28.6050, lng: 77.2000 },
    status: 'available'
  },
  {
    vehicleNumber: 'UK-07-AB-0006',
    driverName: 'Rajesh Verma Rana',
    driverPhone: '9876543215',
    currentLocation: { lat: 28.6250, lng: 77.2200 },
    status: 'available'
  },
  {
    vehicleNumber: 'UK-07-AB-0007',
    driverName: 'Mohit Gupta Negi',
    driverPhone: '9876543216',
    currentLocation: { lat: 28.6300, lng: 77.2050 },
    status: 'available'
  },
  {
    vehicleNumber: 'UK-07-AB-0008',
    driverName: 'Nitin Singh Bisht',
    driverPhone: '9876543217',
    currentLocation: { lat: 28.6000, lng: 77.1950 },
    status: 'available'
  }
];

// Get all vehicles
router.get('/', async (req, res) => {
  try {
    let vehicles = await Vehicle.find();
    
    // Auto-initialize if empty
    if (vehicles.length === 0) {
      vehicles = await Vehicle.insertMany(DEHRADUN_VEHICLES);
    }
    
    res.json({ 
      success: true,
      count: vehicles.length,
      city: 'Dehradun',
      vehicles
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize vehicles
router.post('/initialize', async (req, res) => {
  try {
    const existingVehicles = await Vehicle.countDocuments();
    
    if (existingVehicles === 0) {
      await Vehicle.insertMany(DEHRADUN_VEHICLES);
      res.json({ success: true, message: '8 Dehradun vehicles initialized', count: 8 });
    } else {
      res.json({ success: false, message: 'Vehicles already exist', count: existingVehicles });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new vehicle
router.post('/', async (req, res) => {
  try {
    const { vehicleNumber, driverName, driverPhone } = req.body;

    const existing = await Vehicle.findOne({ vehicleNumber });
    if (existing) {
      return res.status(400).json({ error: 'Vehicle number already exists' });
    }

    const vehicle = new Vehicle({
      vehicleNumber,
      driverName,
      driverPhone,
      currentLocation: {
        lat: 28.6139 + (Math.random() - 0.5) * 0.02,
        lng: 77.2090 + (Math.random() - 0.5) * 0.02
      }
    });

    await vehicle.save();
    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get vehicle by ID
router.get('/:vehicleId', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.vehicleId);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get vehicle by vehicle number
router.get('/number/:vehicleNumber', async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ vehicleNumber: req.params.vehicleNumber });
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update vehicle location
router.put('/:vehicleId/location', async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.vehicleId,
      { currentLocation: { lat, lng } },
      { new: true }
    );
    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Assign task to vehicle
router.post('/:vehicleId/assign-task', async (req, res) => {
  try {
    const { reportId, destination } = req.body;
    const vehicle = await Vehicle.findById(req.params.vehicleId);
    
    const updated = await Vehicle.findByIdAndUpdate(
      req.params.vehicleId,
      {
        currentTask: {
          reportId,
          destination,
          status: 'pending',
          assignedAt: new Date()
        },
        status: 'assigned',
        totalTrips: (vehicle?.totalTrips || 0) + 1
      },
      { new: true }
    );
    res.json({ success: true, vehicle: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Accept task
router.put('/:vehicleId/accept-task', async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.vehicleId,
      {
        'currentTask.status': 'accepted',
        status: 'busy'
      },
      { new: true }
    );
    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete task
router.put('/:vehicleId/complete-task', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.vehicleId);
    
    const updated = await Vehicle.findByIdAndUpdate(
      req.params.vehicleId,
      {
        currentTask: null,
        status: 'available',
        completedTrips: (vehicle?.completedTrips || 0) + 1
      },
      { new: true }
    );
    res.json({ success: true, vehicle: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available vehicles
router.get('/status/available', async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ status: 'available' });
    res.json({ success: true, count: vehicles.length, vehicles });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
