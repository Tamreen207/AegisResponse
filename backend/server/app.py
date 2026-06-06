from flask import Flask, jsonify, render_template_string, send_from_directory
import random
import datetime
import threading
import time
import os

app = Flask(__name__)

FRONTEND_DIR = '/home/rgukt/projects/AegisResponse/frontend/demo'

# ============================================
# Mock Data Generators
# ============================================

INCIDENT_TYPES = ['Flood', 'Fire', 'Earthquake', 'Cyclone', 'Landslide', 'Chemical Spill', 'Building Collapse', 'Tsunami']
CITIES = [
    ('Mumbai', 'Maharashtra'), ('Delhi', 'Delhi'), ('Kolkata', 'West Bengal'),
    ('Chennai', 'Tamil Nadu'), ('Bengaluru', 'Karnataka'), ('Hyderabad', 'Telangana'),
    ('Pune', 'Maharashtra'), ('Ahmedabad', 'Gujarat'), ('Jaipur', 'Rajasthan'),
    ('Lucknow', 'Uttar Pradesh'), ('Guwahati', 'Assam'), ('Dehradun', 'Uttarakhand')
]
SEVERITY_LEVELS = ['critical', 'high', 'medium', 'low']
STATUSES = ['active', 'assigned', 'resolved', 'pending']

def generate_incident(count):
    incidents = []
    for i in range(count):
        location = random.choice(CITIES)
        severity = random.choice(SEVERITY_LEVELS)
        status = random.choice(STATUSES)
        now = datetime.datetime.now()
        time_ago = now - datetime.timedelta(seconds=random.randint(0, 72 * 3600))

        ai_score = (random.uniform(0.9, 1.0) if severity == 'critical'
                    else random.uniform(0.7, 0.9) if severity == 'high'
                    else random.uniform(0.4, 0.7))

        incidents.append({
            'id': f'INC-2025-{str(i + 1001).zfill(4)}',
            'type': random.choice(INCIDENT_TYPES),
            'location': f'{location[0]}, {location[1]}',
            'severity': severity,
            'status': status,
            'ai_score': round(ai_score, 2),
            'time': format_time_ago(time_ago),
            'people_affected': random.randint(10, 500),
            'description': 'Emergency incident reported by citizens via mobile app. AI analysis in progress.'
        })
    priority = {'critical': 0, 'high': 1, 'medium': 2, 'low': 3}
    incidents.sort(key=lambda x: priority[x['severity']])
    return incidents

def format_time_ago(date):
    seconds = (datetime.datetime.now() - date).total_seconds()
    if seconds < 60: return f'{int(seconds)}s ago'
    if seconds < 3600: return f'{int(seconds // 60)}m ago'
    if seconds < 86400: return f'{int(seconds // 3600)}h ago'
    return f'{int(seconds // 86400)}d ago'

# ============================================
# API Routes
# ============================================

@app.route('/api/health')
def health():
    return jsonify({'status': 'healthy', 'service': 'AegisResponse API', 'timestamp': datetime.datetime.now().isoformat()})

@app.route('/api/incidents')
def incidents():
    return jsonify({
        'success': True,
        'data': generate_incident(20),
        'count': 20,
        'timestamp': datetime.datetime.now().isoformat()
    })

@app.route('/api/stats')
def stats():
    return jsonify({
        'success': True,
        'data': {
            'critical': random.randint(15, 35),
            'alerts': random.randint(140, 180),
            'resources': random.randint(1200, 1350),
            'volunteers': random.randint(3800, 4100),
            'hospitals': 1247,
            'active_rescues': random.randint(45, 65)
        },
        'timestamp': datetime.datetime.now().isoformat()
    })

@app.route('/api/resources')
def resources():
    return jsonify({
        'success': True,
        'data': [
            {'name': 'Medical Kits', 'type': 'Medical', 'total': 2450, 'used': random.randint(2000, 2300), 'unit': 'kits'},
            {'name': 'Food Packages', 'type': 'Food', 'total': 12400, 'used': random.randint(8000, 10000), 'unit': 'packages'},
            {'name': 'Shelter Units', 'type': 'Shelter', 'total': 850, 'used': random.randint(600, 750), 'unit': 'units'},
            {'name': 'Rescue Boats', 'type': 'Rescue', 'total': 320, 'used': random.randint(270, 310), 'unit': 'boats'},
            {'name': 'Satellite Phones', 'type': 'Communication', 'total': 1500, 'used': random.randint(750, 900), 'unit': 'units'},
            {'name': 'Generators', 'type': 'Power', 'total': 780, 'used': random.randint(500, 600), 'unit': 'units'}
        ],
        'timestamp': datetime.datetime.now().isoformat()
    })

@app.route('/api/analytics/incidents')
def analytics_incidents():
    return jsonify({
        'success': True,
        'data': {
            'weekly': {
                'labels': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                'flood': [45, 52, 38, 65, 48, 55, 72],
                'fire': [32, 28, 45, 38, 42, 35, 28],
                'earthquake': [12, 8, 15, 10, 18, 14, 11]
            },
            'by_severity': {'critical': 12, 'high': 34, 'medium': 89, 'low': 156},
            'by_type': {t: random.randint(5, 30) for t in INCIDENT_TYPES}
        },
        'timestamp': datetime.datetime.now().isoformat()
    })

@app.route('/api/ai/predictions')
def ai_predictions():
    return jsonify({
        'success': True,
        'data': {
            'flood_risk': {'location': 'Mumbai', 'probability': round(random.uniform(0.6, 0.95), 2), 'hours': 24},
            'fire_risk': {'location': 'Delhi', 'probability': round(random.uniform(0.3, 0.7), 2), 'hours': 12},
            'earthquake_risk': {'location': 'Guwahati', 'probability': round(random.uniform(0.1, 0.4), 2), 'hours': 72}
        },
        'model_accuracy': 0.92,
        'timestamp': datetime.datetime.now().isoformat()
    })

@app.route('/api/ai/fake-detection', methods=['POST'])
def fake_detection():
    return jsonify({
        'success': True,
        'data': {
            'is_fake': random.random() > 0.85,
            'confidence': round(random.uniform(0.75, 0.99), 2),
            'reason': random.choice(['Suspicious language patterns', 'Geographic inconsistency', 'Duplicate report', 'Verified authentic']),
            'model': 'AegisBERT-v2.3'
        },
        'timestamp': datetime.datetime.now().isoformat()
    })

@app.route('/css/<path:filename>')
def serve_css(filename):
    return send_from_directory(os.path.join(FRONTEND_DIR, 'css'), filename)

@app.route('/js/<path:filename>')
def serve_js(filename):
    return send_from_directory(os.path.join(FRONTEND_DIR, 'js'), filename)

@app.route('/')
def index():
    try:
        with open(os.path.join(FRONTEND_DIR, 'index.html'), 'r') as f:
            return render_template_string(f.read())
    except:
        return jsonify({'message': 'AegisResponse API Running', 'docs': '/api/docs'})

@app.route('/api/docs')
def api_docs():
    return jsonify({
        'name': 'AegisResponse API',
        'version': '2.0.0',
        'endpoints': [
            {'path': '/api/health', 'method': 'GET', 'description': 'Health check'},
            {'path': '/api/incidents', 'method': 'GET', 'description': 'Get all incidents'},
            {'path': '/api/stats', 'method': 'GET', 'description': 'Get dashboard stats'},
            {'path': '/api/resources', 'method': 'GET', 'description': 'Get resource data'},
            {'path': '/api/analytics/incidents', 'method': 'GET', 'description': 'Get analytics data'},
            {'path': '/api/ai/predictions', 'method': 'GET', 'description': 'Get AI predictions'},
            {'path': '/api/ai/fake-detection', 'method': 'POST', 'description': 'Fake report detection'}
        ]
    })

# ============================================
# Background Tasks
# ============================================

def background_updates():
    while True:
        time.sleep(30)
        # Simulate real-time data updates
        pass

threading.Thread(target=background_updates, daemon=True).start()

if __name__ == '__main__':
    print('=' * 60)
    print('  🛡️  AegisResponse Platform Server')
    print('  AI-Powered Disaster Response System')
    print('  National Hackathon 2025')
    print('=' * 60)
    print('')
    print('  🌐 Frontend:  http://localhost:5000')
    print('  🔌 API:       http://localhost:5000/api')
    print('  📊 Stats:     http://localhost:5000/api/stats')
    print('  🤖 AI:        http://localhost:5000/api/ai/predictions')
    print('')
    print('  Press Ctrl+C to stop')
    print('=' * 60)
    print('')
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
