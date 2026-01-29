const Statistics = {
    loadDustbinStats: async function () {
        const response = await fetch('/api/dustbins/stats/dashboard');
        return await response.json();
    },

    displayStats: function (stats) {
        const container = document.getElementById('statsContainer');
        container.innerHTML = `
            <div>Total: ${stats.total}</div>
            <div>Full: ${stats.full}</div>
            <div>Scattered: ${stats.scattered}</div>
        `;
    }
};