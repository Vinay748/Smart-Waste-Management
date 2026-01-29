const MapComponent = {
    maps: {},

    initMap: function (elementId, lat, lng, zoomLevel = 13) {
        const map = L.map(elementId).setView([lat, lng], zoomLevel);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);
        this.maps[elementId] = map;
        return map;
    },

    addMarker: function (mapId, lat, lng, label, icon = 'default') {
        const map = this.maps[mapId];
        return L.marker([lat, lng]).addTo(map).bindPopup(label);
    },

    addCircleMarker: function (mapId, lat, lng, color, label) {
        const map = this.maps[mapId];
        return L.circleMarker([lat, lng], { color, radius: 8 }).addTo(map).bindPopup(label);
    },

    drawRoute: function (mapId, points) {
        const map = this.maps[mapId];
        return L.polyline(points, { color: 'blue', weight: 3 }).addTo(map);
    }
};
