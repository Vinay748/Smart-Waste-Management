const API_URL = 'http://localhost:5000/api';

// ============================================
// TAB SWITCHING
// ============================================
function switchTab(tab) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.getElementById(tab).classList.add('active');
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    event.target.classList.add('active');
}

// ============================================
// PHOTO TAB
// ============================================
function showPhotoTab() {
    document.getElementById('photoForm').style.display = 'block';
    document.getElementById('galleryForm').style.display = 'none';
    document.getElementById('trackForm').style.display = 'none';

    const video = document.getElementById('video');
    navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
        video.srcObject = stream;
    }).catch(err => {
        alert('Please enable camera permissions');
    });
}

// ============================================
// GALLERY TAB
// ============================================
function showGalleryTab() {
    document.getElementById('photoForm').style.display = 'none';
    document.getElementById('galleryForm').style.display = 'block';
    document.getElementById('trackForm').style.display = 'none';
}

// ============================================
// TRACK TAB
// ============================================
function showTrackTab() {
    document.getElementById('photoForm').style.display = 'none';
    document.getElementById('galleryForm').style.display = 'none';
    document.getElementById('trackForm').style.display = 'block';
}

// ============================================
// CAPTURE PHOTO
// ============================================
function capturePhoto() {
    const video = document.getElementById('video');
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    const photoData = canvas.toDataURL('image/jpeg');
    document.getElementById('photoPreview').src = photoData;
    document.getElementById('photoPreview').style.display = 'block';
    document.getElementById('mapContainer').style.display = 'block';

    window.capturedPhoto = photoData;

    navigator.geolocation.getCurrentPosition(pos => {
        document.getElementById('latitude').textContent = pos.coords.latitude.toFixed(4);
        document.getElementById('longitude').textContent = pos.coords.longitude.toFixed(4);
        document.getElementById('locationInfo').style.display = 'block';
        window.reportLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    });
}

// ============================================
// GALLERY UPLOAD
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const galleryInput = document.getElementById('galleryInput');
    if (galleryInput) {
        galleryInput.addEventListener('change', (e) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                document.getElementById('galleryPreview').src = event.target.result;
                document.getElementById('galleryPreview').style.display = 'block';
                window.capturedPhoto = event.target.result;
                document.getElementById('mapContainer').style.display = 'block';
                document.getElementById('locationInfo').style.display = 'block';

                navigator.geolocation.getCurrentPosition(pos => {
                    document.getElementById('latitude').textContent = pos.coords.latitude.toFixed(4);
                    document.getElementById('longitude').textContent = pos.coords.longitude.toFixed(4);
                    window.reportLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                });
            };
            reader.readAsDataURL(e.target.files[0]);
        });
    }
});

// ============================================
// SUBMIT REPORT
// ============================================
async function submitReport() {
    try {
        const response = await fetch(`${API_URL}/reports/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                image: window.capturedPhoto,
                lat: window.reportLocation.lat,
                lng: window.reportLocation.lng,
                address: 'Dehradun'
            })
        });

        const data = await response.json();
        alert(`✅ Report Submitted!\nReport ID: ${data.reportId}\n\nSave this ID to track your report.`);
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ============================================
// TRACK REPORT
// ============================================
async function trackReport() {
    const reportId = document.getElementById('reportId').value;
    if (!reportId) {
        alert('Please enter Report ID');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/reports/track/${reportId}`);
        const data = await response.json();

        document.getElementById('trackingMap').style.display = 'block';

        const map = L.map('map2').setView([data.report.location.lat, data.report.location.lng], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        L.marker([data.report.location.lat, data.report.location.lng])
            .addTo(map)
            .bindPopup('Report Location');

        if (data.vehicleLocation) {
            L.marker([data.vehicleLocation.lat, data.vehicleLocation.lng])
                .addTo(map)
                .bindPopup('Vehicle Location');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ============================================
// LOAD DASHBOARD
// ============================================
async function loadDashboard() {
    try {
        // Fetch Vehicles
        const vehiclesRes = await fetch(`${API_URL}/vehicles`);
        const vehiclesData = await vehiclesRes.json();

        // Fetch Dustbins
        const dustbinsRes = await fetch(`${API_URL}/dustbins`);
        const dustbinsData = await dustbinsRes.json();

        // Fetch Statistics
        const statsRes = await fetch(`${API_URL}/dustbins/stats/dashboard`);
        const statsData = await statsRes.json();

        // Update Stats Cards
        document.getElementById('totalDustbins').textContent = statsData.stats.total;
        document.getElementById('alertDustbins').textContent = statsData.stats.alert;
        document.getElementById('totalVehicles').textContent = vehiclesData.count;

        // Initialize Map
        const map = L.map('map3').setView([28.6139, 77.2090], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);

        // Add Dustbins to Map
        dustbinsData.dustbins.forEach(dustbin => {
            const color = dustbin.status === 'full' ? 'red' :
                dustbin.status === 'scattered' ? 'orange' : 'blue';
            L.circleMarker([dustbin.location.lat, dustbin.location.lng], {
                color,
                radius: 8,
                weight: 2,
                opacity: 0.8
            }).bindPopup(`<strong>${dustbin.address}</strong><br/>Status: ${dustbin.status}<br/>Fill: ${dustbin.fillLevel}%`)
                .addTo(map);
        });

        // Add Vehicles to Map
        vehiclesData.vehicles.forEach(vehicle => {
            L.marker([vehicle.currentLocation.lat, vehicle.currentLocation.lng], {
                title: vehicle.driverName
            }).bindPopup(`<strong>${vehicle.vehicleNumber}</strong><br/>${vehicle.driverName}`)
                .addTo(map);
        });

        // Fetch and Display Reports
        const reportsRes = await fetch(`${API_URL}/reports`);
        const reportsData = await reportsRes.json();
        document.getElementById('pendingReports').textContent =
            reportsData.reports.filter(r => r.status === 'pending').length;

        document.getElementById('reportsList').innerHTML =
            reportsData.reports.slice(0, 5).map(r =>
                `<div class="report-item"><strong>${r.reportId}</strong> - Status: <span style="color: ${r.status === 'pending' ? 'orange' : 'green'}">${r.status}</span></div>`
            ).join('');

    } catch (error) {
        console.error('Dashboard Error:', error);
    }
}

// ============================================
// AUTO-RELOAD DASHBOARD
// ============================================
setInterval(() => {
    const adminTab = document.getElementById('admin');
    if (adminTab && adminTab.classList.contains('active')) {
        loadDashboard();
    }
}, 5000);

// ============================================
// MARK TASK COMPLETE
// ============================================
function markComplete() {
    alert('✅ Task marked as complete!');
}