const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const serverConfig = {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'development',
    corsOptions: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        allowedHeaders: ['Content-Type', 'Authorization']
    }
};

function setupMiddleware(app) {
    app.use(cors(serverConfig.corsOptions));
    app.use(express.json({ limit: '50mb' }));
    app.use(express.urlencoded({ limit: '50mb', extended: true }));
}

module.exports = { serverConfig, setupMiddleware };