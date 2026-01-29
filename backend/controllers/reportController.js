const Report = require('../models/Report');

// Submit a new report
exports.submitReport = async (req, res) => {
    try {
        const reportId = 'RPT' + Math.random().toString(36).substr(2, 9).toUpperCase();
        const report = new Report({ ...req.body, reportId });
        await report.save();
        res.json({ success: true, reportId, report });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all reports
exports.getAllReports = async (req, res) => {
    try {
        const reports = await Report.find().sort({ timestamp: -1 });
        res.json({ success: true, reports });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Track a specific report by reportId
exports.trackReport = async (req, res) => {
    try {
        const report = await Report.findOne({ reportId: req.params.reportId });
        if (!report) return res.status(404).json({ error: 'Not found' });
        res.json({ success: true, report });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
