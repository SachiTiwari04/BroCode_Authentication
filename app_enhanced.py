"""
BroCode Behavioral Authentication System - Enhanced with Face Verification
Fusion Model: Keystroke + Mouse + Scroll Dynamics + Face Recognition
"""

from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
import logging
import os
import base64
from datetime import datetime, timedelta
import hashlib
import json
from werkzeug.security import generate_password_hash, check_password_hash
from deepface import DeepFace
import cv2
from PIL import Image
import io

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
CORS(app, supports_credentials=True)

# Create upload directories
os.makedirs('uploads/faces', exist_ok=True)
os.makedirs('uploads/temp', exist_ok=True)

# In-memory user storage (replace with database in production)
users_db = {}
behavioral_patterns_db = {}

# ============================================================================
# SYNTHETIC TRAINING DATA GENERATION
# ============================================================================

NORMAL_PROFILE_DATA = {
    'avg_dwell_ms': {'mean': 120, 'std': 10},
    'std_dwell_ms': {'mean': 30, 'std': 5},
    'avg_flight_ms': {'mean': 180, 'std': 15},
    'std_flight_ms': {'mean': 45, 'std': 8},
    'avg_click_speed_ms': {'mean': 250, 'std': 20},
    'avg_scroll_velocity': {'mean': 150, 'std': 20},
    'movement_entropy': {'mean': 1.2, 'std': 0.15},
    'typing_rhythm_variance': {'mean': 0.15, 'std': 0.03}
}

def generate_synthetic_training_data(n_samples=50):
    """Generate synthetic normal behavioral data for model training"""
    data = {}
    for feature, params in NORMAL_PROFILE_DATA.items():
        data[feature] = np.random.normal(params['mean'], params['std'], n_samples)
    return pd.DataFrame(data)

# Generate training dataset
TRAINING_DF = generate_synthetic_training_data(50)
logger.info(f"Generated training data: {TRAINING_DF.shape}")

# ============================================================================
# MODEL INITIALIZATION
# ============================================================================

# Standardize the training data
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(TRAINING_DF)

# Train Isolation Forest (Anomaly Detection)
isolation_forest = IsolationForest(
    contamination=0.15,
    random_state=42,
    n_estimators=100,
    max_samples='auto'
)
isolation_forest.fit(X_train_scaled)
logger.info("Isolation Forest model trained")

# Train PCA for 2D visualization
pca = PCA(n_components=2, random_state=42)
pca_train_coords = pca.fit_transform(X_train_scaled)
logger.info(f"PCA model fitted. Explained variance: {pca.explained_variance_ratio_}")

# Store PCA coordinates for frontend visualization
PCA_NORMAL_CLUSTER = pca_train_coords.tolist()

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def save_face_image(base64_image, username):
    """Save base64 encoded face image to disk with quality checks"""
    try:
        # Remove data URL prefix if present
        if ',' in base64_image:
            base64_image = base64_image.split(',')[1]

        # Decode base64 image
        image_data = base64.b64decode(base64_image)
        image = Image.open(io.BytesIO(image_data))

        # Convert to OpenCV format for preprocessing
        img_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)

        # Check image quality - ensure sufficient brightness
        gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
        brightness = np.mean(gray)

        if brightness < 40:
            logger.warning(f"Image too dark for {username}: brightness={brightness:.2f}")
        elif brightness > 220:
            logger.warning(f"Image too bright for {username}: brightness={brightness:.2f}")

        # Enhance contrast for better face detection
        img_cv = cv2.convertScaleAbs(img_cv, alpha=1.1, beta=10)

        # Convert back to PIL for saving
        image = Image.fromarray(cv2.cvtColor(img_cv, cv2.COLOR_BGR2RGB))

        # Save image
        filename = f"{username}_{datetime.now().strftime('%Y%m%d%H%M%S')}.jpg"
        filepath = os.path.join('uploads/faces', filename)
        image.save(filepath, quality=95)

        return filepath
    except Exception as e:
        logger.error(f"Error saving face image: {str(e)}")
        return None

def preprocess_face_image(image_path):
    """Preprocess face image for better recognition"""
    try:
        img = cv2.imread(image_path)
        if img is None:
            return None

        # Convert to RGB
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        # Apply histogram equalization for better lighting
        img_yuv = cv2.cvtColor(img, cv2.COLOR_RGB2YUV)
        img_yuv[:,:,0] = cv2.equalizeHist(img_yuv[:,:,0])
        img = cv2.cvtColor(img_yuv, cv2.COLOR_YUV2RGB)

        # Denoise
        img = cv2.fastNlMeansDenoisingColored(img, None, 10, 10, 7, 21)

        # Save preprocessed image
        temp_preprocessed = image_path.replace('.jpg', '_preprocessed.jpg')
        cv2.imwrite(temp_preprocessed, cv2.cvtColor(img, cv2.COLOR_RGB2BGR))

        return temp_preprocessed
    except Exception as e:
        logger.error(f"Preprocessing error: {str(e)}")
        return image_path

def verify_faces(image1_path, base64_image2):
    """Compare two face images using DeepFace with enhanced accuracy"""
    try:
        # Save temporary image for comparison
        if ',' in base64_image2:
            base64_image2 = base64_image2.split(',')[1]

        image_data = base64.b64decode(base64_image2)
        temp_path = os.path.join('uploads/temp', f'temp_{datetime.now().strftime("%Y%m%d%H%M%S")}.jpg')

        # Decode and preprocess the second image
        image = Image.open(io.BytesIO(image_data))
        img_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)

        # Enhance image quality
        img_cv = cv2.convertScaleAbs(img_cv, alpha=1.1, beta=10)

        cv2.imwrite(temp_path, img_cv)

        # Preprocess both images for better comparison
        img1_preprocessed = preprocess_face_image(image1_path)
        img2_preprocessed = preprocess_face_image(temp_path)

        # Verify faces using DeepFace with Facenet512 (more accurate than VGG-Face)
        result = DeepFace.verify(
            img1_path=img1_preprocessed,
            img2_path=img2_preprocessed,
            model_name='Facenet512',  # More accurate model
            detector_backend='opencv',  # Faster detection
            distance_metric='cosine',   # Better for face similarity
            enforce_detection=True,     # Ensure faces are detected
            align=True                  # Align faces before comparison
        )

        # Clean up temp files
        for path in [temp_path, img1_preprocessed, img2_preprocessed]:
            if os.path.exists(path) and '_preprocessed' in path or 'temp_' in path:
                try:
                    os.remove(path)
                except:
                    pass

        # Return verification result
        distance = result.get('distance', 1.0)
        verified = result.get('verified', False)

        # Calculate face similarity score (0-1, higher is better match)
        # For cosine distance: 0 = identical, 1 = completely different
        # Facenet512 threshold is typically around 0.30
        face_score = max(0, 1 - (distance / 0.5))  # Normalize to 0-1 scale

        logger.info(f"Face verification: distance={distance:.4f}, score={face_score:.4f}, verified={verified}")

        return {
            'verified': verified,
            'face_score': face_score,
            'distance': distance
        }
    except Exception as e:
        logger.error(f"Face verification error: {str(e)}")
        # Clean up on error
        if os.path.exists(temp_path):
            os.remove(temp_path)
        return {
            'verified': False,
            'face_score': 0.0,
            'distance': 1.0,
            'error': str(e)
        }

def update_behavioral_profile(username, behavioral_data):
    """Update user's learned behavioral profile"""
    if username not in behavioral_patterns_db:
        behavioral_patterns_db[username] = {
            'patterns': [],
            'avg_profile': None
        }

    # Store the pattern
    behavioral_patterns_db[username]['patterns'].append(behavioral_data)

    # Keep only last 20 patterns
    if len(behavioral_patterns_db[username]['patterns']) > 20:
        behavioral_patterns_db[username]['patterns'] = behavioral_patterns_db[username]['patterns'][-20:]

    # Calculate average profile
    patterns = behavioral_patterns_db[username]['patterns']
    if len(patterns) >= 3:
        df = pd.DataFrame(patterns)
        behavioral_patterns_db[username]['avg_profile'] = df.mean().to_dict()
        logger.info(f"Updated behavioral profile for {username}: {len(patterns)} patterns")

def calculate_behavioral_score_against_profile(username, current_data):
    """Calculate anomaly score against user's learned profile"""
    if username not in behavioral_patterns_db or behavioral_patterns_db[username]['avg_profile'] is None:
        return None

    try:
        avg_profile = behavioral_patterns_db[username]['avg_profile']

        # Calculate deviation from learned profile
        deviations = []
        for key in current_data:
            if key in avg_profile:
                expected = avg_profile[key]
                actual = current_data[key]
                if expected != 0:
                    deviation = abs(actual - expected) / expected
                    deviations.append(deviation)

        if deviations:
            avg_deviation = np.mean(deviations)
            # Convert to 0-1 score (higher = more anomalous)
            profile_score = min(avg_deviation, 1.0)
            return profile_score

        return None
    except Exception as e:
        logger.error(f"Error calculating behavioral score: {str(e)}")
        return None

# ============================================================================
# ROUTES
# ============================================================================

@app.route('/')
def index():
    """Serve the login/register page"""
    return render_template('auth.html')

@app.route('/dashboard')
def dashboard():
    """Serve the main dashboard (requires login)"""
    if 'username' not in session:
        return render_template('auth.html')
    return render_template('dashboard.html', username=session['username'])

@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user with face photo"""
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        face_image = data.get('face_image')

        if not username or not password or not face_image:
            return jsonify({'error': 'Missing required fields'}), 400

        if username in users_db:
            return jsonify({'error': 'Username already exists'}), 400

        # Save face image
        face_path = save_face_image(face_image, username)
        if not face_path:
            return jsonify({'error': 'Failed to save face image'}), 500

        # Store user data
        users_db[username] = {
            'password_hash': generate_password_hash(password),
            'face_photo_path': face_path,
            'created_at': datetime.now().isoformat(),
            'behavioral_profile': None
        }

        logger.info(f"User registered: {username}")

        return jsonify({
            'success': True,
            'message': 'Registration successful!',
            'username': username
        })

    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """Login with password and face verification"""
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        face_image = data.get('face_image')

        if not username or not password or not face_image:
            return jsonify({'error': 'Missing required fields'}), 400

        if username not in users_db:
            return jsonify({'error': 'Invalid credentials'}), 401

        user = users_db[username]

        # Verify password
        if not check_password_hash(user['password_hash'], password):
            return jsonify({'error': 'Invalid credentials'}), 401

        # Verify face
        face_verification = verify_faces(user['face_photo_path'], face_image)

        if not face_verification['verified']:
            return jsonify({
                'error': 'Face verification failed',
                'face_score': face_verification['face_score']
            }), 401

        # Create session
        session['username'] = username
        session['logged_in_at'] = datetime.now().isoformat()

        logger.info(f"User logged in: {username} (Face score: {face_verification['face_score']:.3f})")

        return jsonify({
            'success': True,
            'message': 'Login successful!',
            'username': username,
            'face_score': face_verification['face_score'],
            'show_behavioral_popup': True
        })

    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    """Logout user"""
    session.clear()
    return jsonify({'success': True})

@app.route('/api/pca-cluster', methods=['GET'])
def get_pca_cluster():
    """Return the normal behavior PCA cluster for visualization"""
    return jsonify({
        'cluster': PCA_NORMAL_CLUSTER,
        'feature_names': list(NORMAL_PROFILE_DATA.keys())
    })

@app.route('/api/score', methods=['POST'])
def calculate_fusion_score():
    """
    Main endpoint: Calculate Fusion Anomaly Score with Face Verification
    """
    try:
        data = request.get_json()

        # Extract behavioral features
        feature_names = list(NORMAL_PROFILE_DATA.keys())
        features = [data.get(f, 0) for f in feature_names]

        # Create feature vector
        feature_vector = np.array(features).reshape(1, -1)

        # Standardize using fitted scaler
        feature_vector_scaled = scaler.transform(feature_vector)

        # Calculate anomaly score using Isolation Forest
        raw_score = isolation_forest.decision_function(feature_vector_scaled)[0]

        # Normalize to 0.0-1.0 range (higher = more anomalous)
        min_score = -0.4
        max_score = 0.4
        behavioral_score = 1.0 - ((raw_score - min_score) / (max_score - min_score))
        behavioral_score = np.clip(behavioral_score, 0.0, 1.0)

        # Apply sensitivity boost
        if raw_score < -0.2:
            behavioral_score = min(behavioral_score * 1.3, 1.0)

        # Get face verification score if provided
        face_score = 1.0
        face_verified = True
        face_weight = 0.3  # 30% weight for face, 70% for behavioral

        if 'face_image' in data and 'username' in session:
            username = session['username']
            if username in users_db:
                face_result = verify_faces(users_db[username]['face_photo_path'], data['face_image'])
                face_score = face_result['face_score']
                face_verified = face_result['verified']

        # Calculate profile-based score if available
        profile_score = None
        if 'username' in session:
            username = session['username']
            behavioral_data = {k: v for k, v in data.items() if k in feature_names}
            profile_score = calculate_behavioral_score_against_profile(username, behavioral_data)

        # Calculate final fusion score
        # Combine behavioral anomaly (70%), face verification (30%)
        fusion_score = (behavioral_score * 0.7) + ((1 - face_score) * 0.3)

        # If we have a learned profile, blend it in
        if profile_score is not None:
            fusion_score = (fusion_score * 0.6) + (profile_score * 0.4)

        # Calculate PCA coordinates
        pca_coords = pca.transform(feature_vector_scaled)[0]
        pca_x, pca_y = float(pca_coords[0]), float(pca_coords[1])

        # Determine risk level
        if fusion_score <= 0.60:
            risk_level = "TRUSTED"
        elif fusion_score <= 0.75:
            risk_level = "MEDIUM_RISK"
        else:
            risk_level = "HIGH_RISK"

        logger.info(f"Score: {fusion_score:.3f} | Behavioral: {behavioral_score:.3f} | Face: {face_score:.3f} | Risk: {risk_level}")

        return jsonify({
            'fusion_score': round(fusion_score, 4),
            'behavioral_score': round(behavioral_score, 4),
            'face_score': round(face_score, 4),
            'face_verified': face_verified,
            'profile_score': round(profile_score, 4) if profile_score is not None else None,
            'pca_x': round(pca_x, 4),
            'pca_y': round(pca_y, 4),
            'risk_level': risk_level,
            'raw_anomaly_score': round(raw_score, 4)
        })

    except Exception as e:
        logger.error(f"Error in score calculation: {str(e)}")
        return jsonify({'error': str(e)}), 400

@app.route('/api/learn-pattern', methods=['POST'])
def learn_pattern():
    """Store behavioral pattern for continuous learning"""
    try:
        if 'username' not in session:
            return jsonify({'error': 'Not authenticated'}), 401

        data = request.get_json()
        username = session['username']

        # Extract behavioral features
        feature_names = list(NORMAL_PROFILE_DATA.keys())
        behavioral_data = {k: data.get(k, 0) for k in feature_names}

        # Update behavioral profile
        update_behavioral_profile(username, behavioral_data)

        # Get pattern count
        pattern_count = len(behavioral_patterns_db[username]['patterns'])
        has_profile = behavioral_patterns_db[username]['avg_profile'] is not None

        return jsonify({
            'success': True,
            'pattern_count': pattern_count,
            'has_profile': has_profile,
            'message': f'Pattern learned! ({pattern_count} patterns stored)'
        })

    except Exception as e:
        logger.error(f"Error learning pattern: {str(e)}")
        return jsonify({'error': str(e)}), 400

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'operational',
        'model': 'IsolationForest + DeepFace',
        'features': len(NORMAL_PROFILE_DATA),
        'training_samples': len(TRAINING_DF),
        'users_count': len(users_db),
        'behavioral_profiles': len(behavioral_patterns_db)
    })

@app.route('/api/session', methods=['GET'])
def get_session():
    """Get current session info"""
    return jsonify({
        'logged_in': 'username' in session,
        'username': session.get('username')
    })

# ============================================================================
# MAIN
# ============================================================================

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
