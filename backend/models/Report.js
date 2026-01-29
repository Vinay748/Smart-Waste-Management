const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    reportId: { type: String, unique: true },
    image: String,
    location: {
        lat: Number,
        lng: Number
    },
    address: String,
    aiVerification: {
        status: String,
        confidence: Number
    },
    verified: Boolean,
    status: { type: String, default: 'pending' },
    assignedDriver: String,
    timestamp: { type: Date, default: Date.now },
    completedAt: Date
});

module.exports = mongoose.model('Report', reportSchema);
