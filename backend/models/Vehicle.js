const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    vehicleNumber: { type: String, unique: true, required: true },
    driverName: { type: String, required: true },
    driverPhone: String,
    status: { type: String, default: 'available' },
    currentLocation: {
        lat: Number,
        lng: Number
    },
    currentTask: {
        reportId: String,
        destination: {
            lat: Number,
            lng: Number
        },
        status: String
    },
    totalTrips: { type: Number, default: 0 },
    completedTrips: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
