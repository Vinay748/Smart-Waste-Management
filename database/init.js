const mongoose = require('mongoose');

async function initializeDatabase() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/waste_management');
        console.log('✅ Database initialized');

        // Create indexes
        const db = mongoose.connection.db;
        await db.collection('vehicles').createIndex({ vehicleNumber: 1 });
        await db.collection('dustbins').createIndex({ dustbinId: 1 });
        await db.collection('reports').createIndex({ reportId: 1 });

        console.log('✅ Indexes created');
    } catch (error) {
        console.error('❌ Database initialization error:', error);
        process.exit(1);
    }
}

module.exports = { initializeDatabase };