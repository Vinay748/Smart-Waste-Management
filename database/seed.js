const mongoose = require('mongoose');
const Vehicle = require('../backend/models/Vehicle');
const Dustbin = require('../backend/models/Dustbin');

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/waste_management');
    
    // Seed vehicles
    const vehicleCount = await Vehicle.countDocuments();
    if (vehicleCount === 0) {
      const vehicles = [
        { vehicleNumber: 'UK-07-AB-0001', driverName: 'Raj Kumar Singh', driverPhone: '9876543210', currentLocation: { lat: 28.6139, lng: 77.2090 }, status: 'available' },
        { vehicleNumber: 'UK-07-AB-0002', driverName: 'Amit Singh Negi', driverPhone: '9876543211', currentLocation: { lat: 28.6150, lng: 77.2100 }, status: 'available' },
        { vehicleNumber: 'UK-07-AB-0003', driverName: 'Vikram Patel Mehta', driverPhone: '9876543212', currentLocation: { lat: 28.6100, lng: 77.2050 }, status: 'available' },
        { vehicleNumber: 'UK-07-AB-0004', driverName: 'Suresh Kumar Joshi', driverPhone: '9876543213', currentLocation: { lat: 28.6200, lng: 77.2150 }, status: 'available' },
        { vehicleNumber: 'UK-07-AB-0005', driverName: 'Arjun Sharma Nain', driverPhone: '9876543214', currentLocation: { lat: 28.6050, lng: 77.2000 }, status: 'available' },
        { vehicleNumber: 'UK-07-AB-0006', driverName: 'Rajesh Verma Rana', driverPhone: '9876543215', currentLocation: { lat: 28.6250, lng: 77.2200 }, status: 'available' },
        { vehicleNumber: 'UK-07-AB-0007', driverName: 'Mohit Gupta Negi', driverPhone: '9876543216', currentLocation: { lat: 28.6300, lng: 77.2050 }, status: 'available' },
        { vehicleNumber: 'UK-07-AB-0008', driverName: 'Nitin Singh Bisht', driverPhone: '9876543217', currentLocation: { lat: 28.6000, lng: 77.1950 }, status: 'available' }
      ];
      await Vehicle.insertMany(vehicles);
      console.log('✅ Vehicles seeded');
    }
    
    // Seed dustbins
    const dustbinCount = await Dustbin.countDocuments();
    if (dustbinCount === 0) {
      const dustbins = [
        { dustbinId: 'DB-DLH-001', address: 'Clock Tower, Sector 12', sector: 'Sector 12', location: { lat: 28.6139, lng: 77.2090 }, status: 'normal', fillLevel: 45 },
        { dustbinId: 'DB-DLH-002', address: 'Paltan Bazaar, Sector 12', sector: 'Sector 12', location: { lat: 28.6145, lng: 77.2095 }, status: 'normal', fillLevel: 35 },
        { dustbinId: 'DB-DLH-003', address: 'Park Avenue, Sector 13', sector: 'Sector 13', location: { lat: 28.6200, lng: 77.2150 }, status: 'full', fillLevel: 92 },
        { dustbinId: 'DB-DLH-004', address: 'Hospital Road, Sector 13', sector: 'Sector 13', location: { lat: 28.6195, lng: 77.2145 }, status: 'normal', fillLevel: 50 },
        { dustbinId: 'DB-DLH-005', address: 'School Road, Sector 14', sector: 'Sector 14', location: { lat: 28.6100, lng: 77.2050 }, status: 'scattered', fillLevel: 88 },
        { dustbinId: 'DB-DLH-006', address: 'Residential, Sector 14', sector: 'Sector 14', location: { lat: 28.6105, lng: 77.2055 }, status: 'normal', fillLevel: 60 },
        { dustbinId: 'DB-DLH-007', address: 'Commercial Hub, Sector 15', sector: 'Sector 15', location: { lat: 28.6250, lng: 77.2200 }, status: 'full', fillLevel: 95 },
        { dustbinId: 'DB-DLH-008', address: 'Market Square, Sector 15', sector: 'Sector 15', location: { lat: 28.6255, lng: 77.2205 }, status: 'normal', fillLevel: 55 },
        { dustbinId: 'DB-DLH-009', address: 'Park Lane, Sector 16', sector: 'Sector 16', location: { lat: 28.6300, lng: 77.2050 }, status: 'normal', fillLevel: 40 },
        { dustbinId: 'DB-DLH-010', address: 'Community Center, Sector 16', sector: 'Sector 16', location: { lat: 28.6305, lng: 77.2055 }, status: 'empty', fillLevel: 10 },
        { dustbinId: 'DB-DLH-011', address: 'Main Bazaar, Sector 17', sector: 'Sector 17', location: { lat: 28.6050, lng: 77.2000 }, status: 'full', fillLevel: 90 },
        { dustbinId: 'DB-DLH-012', address: 'Shopping Complex, Sector 17', sector: 'Sector 17', location: { lat: 28.6055, lng: 77.2005 }, status: 'normal', fillLevel: 65 },
        { dustbinId: 'DB-DLH-013', address: 'Office District, Sector 18', sector: 'Sector 18', location: { lat: 28.6000, lng: 77.1950 }, status: 'normal', fillLevel: 45 },
        { dustbinId: 'DB-DLH-014', address: 'IT Park, Sector 18', sector: 'Sector 18', location: { lat: 28.6005, lng: 77.1955 }, status: 'normal', fillLevel: 30 },
        { dustbinId: 'DB-DLH-015', address: 'University Campus, Sector 19', sector: 'Sector 19', location: { lat: 28.5950, lng: 77.2100 }, status: 'scattered', fillLevel: 85 },
        { dustbinId: 'DB-DLH-016', address: 'Residential, Sector 19', sector: 'Sector 19', location: { lat: 28.5955, lng: 77.2105 }, status: 'normal', fillLevel: 50 }
      ];
      await Dustbin.insertMany(dustbins);
      console.log('✅ Dustbins seeded');
    }
    
    console.log('✅ Database seeding complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();