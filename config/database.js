const mongoose = require('mongoose');

const databaseConfig = {
    url: process.env.MONGO_URI || 'mongodb://localhost:27017/waste_management',
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
    }
};

async function connectDatabase() {
    try {
        await mongoose.connect(databaseConfig.url, databaseConfig.options);
        console.log('✅ MongoDB Connected');
        return mongoose.connection;
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error);
        process.exit(1);
    }
}

module.exports = { connectDatabase, databaseConfig };