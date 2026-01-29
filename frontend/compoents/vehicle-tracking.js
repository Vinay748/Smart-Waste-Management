const VehicleTracking = {
    loadVehicles: async function () {
        const response = await fetch('/api/vehicles');
        const data = await response.json();
        return data.vehicles;
    },

    updateVehicleLocation: async function (vehicleId, lat, lng) {
        const response = await fetch(`/api/vehicles/${vehicleId}/location`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat, lng })
        });
        return await response.json();
    },

    getRoute: function (startPoint, endPoint) {
        return L.Routing.control({
            waypoints: [L.latLng(startPoint), L.latLng(endPoint)]
        });
    }
};