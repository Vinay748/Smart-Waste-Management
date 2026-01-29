const API = {
    baseURL: 'http://localhost:5000/api',

    async fetchVehicles() {
        const response = await fetch(`${this.baseURL}/vehicles`);
        return await response.json();
    },

    async fetchDustbins() {
        const response = await fetch(`${this.baseURL}/dustbins`);
        return await response.json();
    },

    async fetchReports() {
        const response = await fetch(`${this.baseURL}/reports`);
        return await response.json();
    },

    async submitReport(data) {
        const response = await fetch(`${this.baseURL}/reports/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await response.json();
    },

    async trackReport(reportId) {
        const response = await fetch(`${this.baseURL}/reports/track/${reportId}`);
        return await response.json();
    }
};