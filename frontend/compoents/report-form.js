const ReportForm = {
    capturePhotoWithCamera: async function () {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const video = document.getElementById('cameraStream');
        video.srcObject = stream;
    },

    submitReport: async function (imageData, lat, lng, address) {
        const response = await fetch('/api/reports/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageData, lat, lng, address })
        });

        return await response.json();
    }
};