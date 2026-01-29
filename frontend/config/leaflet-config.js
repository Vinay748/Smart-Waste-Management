const LeafletConfig = {
    tileLayer: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
    defaultCenter: [28.6139, 77.2090],
    defaultZoom: 13,
    maxZoom: 19,
    minZoom: 5,

    initMap: function (element) {
        const map = L.map(element).setView(this.defaultCenter, this.defaultZoom);
        L.tileLayer(this.tileLayer, { attribution: this.attribution }).addTo(map);
        return map;
    }
};