const mongoose = require('mongoose');

const dustbinSchema = new mongoose.Schema({
    dustbinId: { type: String, unique: true },
    location: {
        lat: Number,
        lng: Number
    },
    address: String,
    sector: String,
    area: String,
    status: {
        type: String,
        default: 'empty',
        enum: ['empty', 'normal', 'full', 'scattered']
    },
    fillLevel: { type: Number, default: 0, min: 0, max: 100 },
    lastCleaned: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Dustbin', dustbinSchema);
