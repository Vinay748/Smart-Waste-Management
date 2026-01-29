const mongoose = require('mongoose');
const Vehicle = require('../backend/models/Vehicle');
const Dustbin = require('../backend/models/Dustbin');

describe('Database', () => {
    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/waste_management_test');
    });

    test('Should create a vehicle', async () => {
        const vehicle = await Vehicle.create({
            vehicleNumber: 'UK-07-AB-TEST',
            driverName: 'Test Driver',
            currentLocation: { lat: 28.6139, lng: 77.2090 }
        });
        expect(vehicle.vehicleNumber).toBe('UK-07-AB-TEST');
    });

    test('Should create a dustbin', async () => {
        const dustbin = await Dustbin.create({
            dustbinId: 'DB-TEST-001',
            address: 'Test Address',
            location: { lat: 28.6139, lng: 77.2090 }
        });
        expect(dustbin.dustbinId).toBe('DB-TEST-001');
    });

    afterAll(async () => {
        await mongoose.connection.close();
    });
});