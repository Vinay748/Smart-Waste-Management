const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Report Schema
const reportSchema = new mongoose.Schema({
  reportId: { type: String, unique: true },
  image: String,
  location: { lat: Number, lng: Number },
  address: String,
  aiVerification: { status: String, confidence: Number },
  verified: Boolean,
  status: { type: String, default: 'pending' },
  assignedDriver: String,
  timestamp: { type: Date, default: Date.now },
  completedAt: Date
});

const Report = mongoose.model('Report', reportSchema);

// Submit report
router.post('/submit', async (req, res) => {
  try {
    const { image, lat, lng, address } = req.body;
    const reportId = 'RPT' + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    const report = new Report({
      reportId,
      image,
      location: { lat, lng },
      address,
      aiVerification: { status: ['full', 'empty', 'scattered'][Math.floor(Math.random() * 3)], confidence: 0.95 },
      verified: true
    });

    await report.save();
    res.json({ success: true, reportId, message: 'Report submitted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all reports
router.get('/', async (req, res) => {
  try {
    const reports = await Report.find().sort({ timestamp: -1 });
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Track report
router.get('/track/:reportId', async (req, res) => {
  try {
    const report = await Report.findOne({ reportId: req.params.reportId });
    if (!report) return res.status(404).json({ error: 'Not found' });
    
    res.json({ 
      report, 
      vehicleLocation: { 
        lat: report.location.lat + 0.005, 
        lng: report.location.lng + 0.005 
      } 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
