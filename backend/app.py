from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import tensorflow as tf
import cv2
import numpy as np
from bson import ObjectId
import os
from datetime import datetime
import base64

app = Flask(__name__)
CORS(app)

# ========== LOAD YOUR ML MODEL ==========
model = tf.keras.models.load_model('dustbin_alarm_model.keras')
IMG_SIZE = 224

# MongoDB Connection
client = MongoClient('mongodb://localhost:27017/')
db = client['waste_management']
dustbins_collection = db['dustbins']
reports_collection = db['reports']
vehicles_collection = db['vehicles']
routes_collection = db['routes']

# ========== YOUR EXISTING PREPROCESSING CODE ==========
def preprocess_image(img):
    """Preprocess image array for prediction (from your dustbin_alarm_predict.py)"""
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, (IMG_SIZE, IMG_SIZE))
    img = tf.keras.applications.mobilenet_v2.preprocess_input(img)
    img = np.expand_dims(img, axis=0)
    return img

# ========== YOUR EXISTING CLASSIFICATION CODE ==========
def classify_dustbin(image_data):
    """Classify dustbin using your trained model"""
    # Decode base64 image
    nparr = np.frombuffer(base64.b64decode(image_data), np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Use your preprocessing function
    preprocessed_img = preprocess_image(img)
    
    # Get predictions from your model
    preds = model.predict(preprocessed_img, verbose=0)[0]
    
    is_full, is_empty, is_scattered = preds
    
    # Determine status based on your logic
    if is_empty > 0.5:
        status = 'empty'
    elif is_full > 0.7:
        status = 'full'
    elif is_scattered > 0.5:
        status = 'scattered'
    else:
        status = 'normal'
    
    return {
        'is_full': float(is_full),
        'is_empty': float(is_empty),
        'is_scattered': float(is_scattered),
        'status': status
    }

# ============ REST OF YOUR API ROUTES ============

@app.route('/api/dustbins', methods=['GET'])
def get_all_dustbins():
    """Get all dustbins for admin dashboard map"""
    dustbins = list(dustbins_collection.find())
    for dustbin in dustbins:
        dustbin['_id'] = str(dustbin['_id'])
    return jsonify({'dustbins': dustbins})

@app.route('/api/dustbins', methods=['POST'])
def add_dustbin():
    """Admin adds new dustbin location"""
    data = request.json
    dustbin = {
        'location': {'lat': data['lat'], 'lng': data['lng']},
        'address': data.get('address', ''),
        'status': 'empty',
        'fillLevel': 0,
        'lastCleaned': datetime.now(),
        'createdBy': 'admin',
        'createdAt': datetime.now()
    }
    result = dustbins_collection.insert_one(dustbin)
    return jsonify({'success': True, 'dustbinId': str(result.inserted_id)})

@app.route('/api/dustbins/<dustbin_id>', methods=['PUT'])
def update_dustbin(dustbin_id):
    """Update dustbin status (after cleaning)"""
    data = request.json
    dustbins_collection.update_one(
        {'_id': ObjectId(dustbin_id)},
        {'$set': {
            'status': data['status'],
            'fillLevel': data.get('fillLevel', 0),
            'lastCleaned': datetime.now()
        }}
    )
    return jsonify({'success': True})

@app.route('/api/reports/submit', methods=['POST'])
def submit_public_report():
    """Public submits dustbin photo with GPS"""
    data = request.json
    image_data = data['image']  # base64 encoded
    lat = data['lat']
    lng = data['lng']
    
    # Run AI classification using your model
    ai_result = classify_dustbin(image_data)
    
    # Check if dustbin exists nearby (within 50m radius)
    nearby_dustbin = dustbins_collection.find_one({
        'location.lat': {'$gte': lat - 0.0005, '$lte': lat + 0.0005},
        'location.lng': {'$gte': lng - 0.0005, '$lte': lng + 0.0005}
    })
    
    report = {
        'userId': data.get('userId', 'anonymous'),
        'image': image_data,
        'location': {'lat': lat, 'lng': lng},
        'aiVerification': ai_result,
        'dustbinId': str(nearby_dustbin['_id']) if nearby_dustbin else None,
        'verified': nearby_dustbin is not None,
        'status': 'pending',
        'timestamp': datetime.now()
    }
    
    result = reports_collection.insert_one(report)
    
    # If verified and full/scattered, update dustbin status
    if nearby_dustbin and (ai_result['status'] == 'full' or ai_result['status'] == 'scattered'):
        dustbins_collection.update_one(
            {'_id': nearby_dustbin['_id']},
            {'$set': {'status': ai_result['status']}}
        )
    
    return jsonify({
        'success': True,
        'reportId': str(result.inserted_id),
        'verified': report['verified'],
        'aiResult': ai_result
    })

@app.route('/api/reports', methods=['GET'])
def get_all_reports():
    """Admin views all public reports"""
    reports = list(reports_collection.find().sort('timestamp', -1).limit(50))
    for report in reports:
        report['_id'] = str(report['_id'])
        # Remove base64 image from list view for performance
        report.pop('image', None)
    return jsonify({'reports': reports})

@app.route('/api/vehicles', methods=['GET'])
def get_vehicles():
    """Get all vehicles with current location"""
    vehicles = list(vehicles_collection.find())
    for vehicle in vehicles:
        vehicle['_id'] = str(vehicle['_id'])
    return jsonify({'vehicles': vehicles})

@app.route('/api/vehicles/<vehicle_id>/location', methods=['PUT'])
def update_vehicle_location(vehicle_id):
    """Driver app updates vehicle GPS location"""
    data = request.json
    vehicles_collection.update_one(
        {'_id': ObjectId(vehicle_id)},
        {'$set': {
            'currentLocation': {'lat': data['lat'], 'lng': data['lng']},
            'lastUpdated': datetime.now()
        }}
    )
    return jsonify({'success': True})

@app.route('/api/routes', methods=['POST'])
def create_route():
    """Admin creates collection route"""
    data = request.json
    route = {
        'name': data['name'],
        'dustbinIds': data['dustbinIds'],
        'vehicleId': data['vehicleId'],
        'status': 'pending',
        'createdAt': datetime.now()
    }
    result = routes_collection.insert_one(route)
    return jsonify({'success': True, 'routeId': str(result.inserted_id)})

@app.route('/api/routes/vehicle/<vehicle_id>', methods=['GET'])
def get_vehicle_route(vehicle_id):
    """Driver gets assigned route"""
    route = routes_collection.find_one({'vehicleId': vehicle_id, 'status': {'$ne': 'completed'}})
    if route:
        route['_id'] = str(route['_id'])
        # Get dustbin details
        dustbins = []
        for dustbin_id in route['dustbinIds']:
            dustbin = dustbins_collection.find_one({'_id': ObjectId(dustbin_id)})
            if dustbin:
                dustbin['_id'] = str(dustbin['_id'])
                dustbins.append(dustbin)
        route['dustbins'] = dustbins
        return jsonify({'route': route})
    return jsonify({'route': None})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
