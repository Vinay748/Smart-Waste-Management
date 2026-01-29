const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Dustbin Schema
const dustbinSchema = new mongoose.Schema({
  dustbinId: { type: String, unique: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  address: String,
  sector: String,
  area: String,
  status: { type: String, default: 'empty', enum: ['empty', 'normal', 'full', 'scattered'] },
  fillLevel: { type: Number, default: 0, min: 0, max: 100 },
  lastCleaned: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Dustbin = mongoose.model('Dustbin', dustbinSchema);

// ✅ ALL 16 DUSTBINS IN DEHRADUN SECTORS
const DEHRADUN_DUSTBINS = [
  // Sector 12
  {
    dustbinId: 'DB-DLH-001',
    address: 'Clock Tower, Sector 12, Dehradun',
    sector: 'Sector 12',
    area: 'City Center',
    location: { lat: 28.6139, lng: 77.2090 },
    status: 'normal',
    fillLevel: 45
  },
  {
    dustbinId: 'DB-DLH-002',
    address: 'Paltan Bazaar, Sector 12, Dehradun',
    sector: 'Sector 12',
    area: 'Market',
    location: { lat: 28.6145, lng: 77.2095 },
    status: 'normal',
    fillLevel: 35
  },
  // Sector 13
  {
    dustbinId: 'DB-DLH-003',
    address: 'Park Avenue, Sector 13, Dehradun',
    sector: 'Sector 13',
    area: 'Commercial',
    location: { lat: 28.6200, lng: 77.2150 },
    status: 'full',
    fillLevel: 92
  },
  {
    dustbinId: 'DB-DLH-004',
    address: 'Hospital Road, Sector 13, Dehradun',
    sector: 'Sector 13',
    area: 'Medical',
    location: { lat: 28.6195, lng: 77.2145 },
    status: 'normal',
    fillLevel: 50
  },
  // Sector 14
  {
    dustbinId: 'DB-DLH-005',
    address: 'School Road, Sector 14, Dehradun',
    sector: 'Sector 14',
    area: 'Educational',
    location: { lat: 28.6100, lng: 77.2050 },
    status: 'scattered',
    fillLevel: 88
  },
  {
    dustbinId: 'DB-DLH-006',
    address: 'Residential Complex, Sector 14, Dehradun',
    sector: 'Sector 14',
    area: 'Residential',
    location: { lat: 28.6105, lng: 77.2055 },
    status: 'normal',
    fillLevel: 60
  },
  // Sector 15
  {
    dustbinId: 'DB-DLH-007',
    address: 'Commercial Hub, Sector 15, Dehradun',
    sector: 'Sector 15',
    area: 'Business',
    location: { lat: 28.6250, lng: 77.2200 },
    status: 'full',
    fillLevel: 95
  },
  {
    dustbinId: 'DB-DLH-008',
    address: 'Market Square, Sector 15, Dehradun',
    sector: 'Sector 15',
    area: 'Retail',
    location: { lat: 28.6255, lng: 77.2205 },
    status: 'normal',
    fillLevel: 55
  },
  // Sector 16
  {
    dustbinId: 'DB-DLH-009',
    address: 'Park Lane, Sector 16, Dehradun',
    sector: 'Sector 16',
    area: 'Recreation',
    location: { lat: 28.6300, lng: 77.2050 },
    status: 'normal',
    fillLevel: 40
  },
  {
    dustbinId: 'DB-DLH-010',
    address: 'Community Center, Sector 16, Dehradun',
    sector: 'Sector 16',
    area: 'Community',
    location: { lat: 28.6305, lng: 77.2055 },
    status: 'empty',
    fillLevel: 10
  },
  // Sector 17
  {
    dustbinId: 'DB-DLH-011',
    address: 'Main Bazaar, Sector 17, Dehradun',
    sector: 'Sector 17',
    area: 'Shopping',
    location: { lat: 28.6050, lng: 77.2000 },
    status: 'full',
    fillLevel: 90
  },
  {
    dustbinId: 'DB-DLH-012',
    address: 'Shopping Complex, Sector 17, Dehradun',
    sector: 'Sector 17',
    area: 'Retail',
    location: { lat: 28.6055, lng: 77.2005 },
    status: 'normal',
    fillLevel: 65
  },
  // Sector 18
  {
    dustbinId: 'DB-DLH-013',
    address: 'Office District, Sector 18, Dehradun',
    sector: 'Sector 18',
    area: 'Corporate',
    location: { lat: 28.6000, lng: 77.1950 },
    status: 'normal',
    fillLevel: 45
  },
  {
    dustbinId: 'DB-DLH-014',
    address: 'IT Park, Sector 18, Dehradun',
    sector: 'Sector 18',
    area: 'Technology',
    location: { lat: 28.6005, lng: 77.1955 },
    status: 'normal',
    fillLevel: 30
  },
  // Sector 19
  {
    dustbinId: 'DB-DLH-015',
    address: 'University Campus, Sector 19, Dehradun',
    sector: 'Sector 19',
    area: 'Educational',
    location: { lat: 28.5950, lng: 77.2100 },
    status: 'scattered',
    fillLevel: 85
  },
  {
    dustbinId: 'DB-DLH-016',
    address: 'Residential Area, Sector 19, Dehradun',
    sector: 'Sector 19',
    area: 'Residential',
    location: { lat: 28.5955, lng: 77.2105 },
    status: 'normal',
    fillLevel: 50
  }
];

// Get all dustbins
router.get('/', async (req, res) => {
  try {
    let dustbins = await Dustbin.find();
    
    if (dustbins.length === 0) {
      dustbins = await Dustbin.insertMany(DEHRADUN_DUSTBINS);
    }
    
    res.json({ 
      success: true,
      count: dustbins.length,
      city: 'Dehradun',
      dustbins
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize dustbins
router.post('/initialize', async (req, res) => {
  try {
    const existingDustbins = await Dustbin.countDocuments();
    
    if (existingDustbins === 0) {
      await Dustbin.insertMany(DEHRADUN_DUSTBINS);
      res.json({ success: true, message: '16 Dehradun dustbins initialized', count: 16 });
    } else {
      res.json({ success: false, message: 'Dustbins already exist', count: existingDustbins });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get statistics
router.get('/stats/dashboard', async (req, res) => {
  try {
    const total = await Dustbin.countDocuments();
    const full = await Dustbin.countDocuments({ status: 'full' });
    const scattered = await Dustbin.countDocuments({ status: 'scattered' });
    const normal = await Dustbin.countDocuments({ status: 'normal' });
    const empty = await Dustbin.countDocuments({ status: 'empty' });
    
    res.json({ 
      success: true,
      stats: {
        total,
        full,
        scattered,
        normal,
        empty,
        alert: full + scattered
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get alert dustbins
router.get('/status/alert', async (req, res) => {
  try {
    const dustbins = await Dustbin.find({ status: { $in: ['full', 'scattered'] } });
    res.json({ success: true, count: dustbins.length, dustbins });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dustbin by ID
router.get('/:dustbinId', async (req, res) => {
  try {
    const dustbin = await Dustbin.findById(req.params.dustbinId);
    if (!dustbin) return res.status(404).json({ error: 'Dustbin not found' });
    res.json({ success: true, dustbin });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update dustbin status
router.put('/:dustbinId/status', async (req, res) => {
  try {
    const { status, fillLevel } = req.body;
    const dustbin = await Dustbin.findByIdAndUpdate(
      req.params.dustbinId,
      { status, fillLevel: fillLevel || 0, updatedAt: Date.now() },
      { new: true }
    );
    res.json({ success: true, dustbin });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
