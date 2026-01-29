const Dustbin = require('../models/Dustbin');

// Get all dustbins
exports.getAllDustbins = async (req, res) => {
    try {
        const dustbins = await Dustbin.find();
        res.json({ success: true, count: dustbins.length, dustbins });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update a dustbin's status and fill level
exports.updateStatus = async (req, res) => {
    try {
        const dustbin = await Dustbin.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status, fillLevel: req.body.fillLevel },
            { new: true }
        );
        res.json({ success: true, dustbin });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get statistics for dashboard
exports.getStatistics = async (req, res) => {
    try {
        const total = await Dustbin.countDocuments();
        const full = await Dustbin.countDocuments({ status: 'full' });
        const scattered = await Dustbin.countDocuments({ status: 'scattered' });
        res.json({
            success: true,
            stats: { total, full, scattered, alert: full + scattered }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
