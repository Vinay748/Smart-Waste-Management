const request = require('supertest');
const { app } = require('../backend/server');

describe('API Endpoints', () => {
    test('GET /api/health should return server status', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('✅ Running');
    });

    test('GET /api/vehicles should return 8 vehicles', async () => {
        const res = await request(app).get('/api/vehicles');
        expect(res.status).toBe(200);
        expect(res.body.count).toBe(8);
    });

    test('GET /api/dustbins should return 16 dustbins', async () => {
        const res = await request(app).get('/api/dustbins');
        expect(res.status).toBe(200);
        expect(res.body.count).toBe(16);
    });
});