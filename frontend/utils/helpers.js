const Helpers = {
    formatDate: function (date) {
        return new Date(date).toLocaleDateString();
    },

    calculateDistance: function (lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return (R * c).toFixed(2);
    },

    getStatusColor: function (status) {
        const colors = {
            'pending': '#FFC107',
            'assigned': '#2196F3',
            'completed': '#4CAF50',
            'full': '#F44336',
            'scattered': '#FF9800',
            'normal': '#2196F3'
        };
        return colors[status] || '#999';
    }
};