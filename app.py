"""
BroCode Behavioral Authentication System - Flask Backend
Fusion Model: Keystroke + Mouse + Scroll Dynamics
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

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
# ROUTES
# ============================================================================

@app.route('/')
def index():
    """Serve the main application page"""
    return render_template('index.html')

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
    Main endpoint: Calculate Fusion Anomaly Score
    
    Expected JSON payload:
    {
        "avg_dwell_ms": float,
        "std_dwell_ms": float,
        "avg_flight_ms": float,
        "std_flight_ms": float,
        "avg_click_speed_ms": float,
        "avg_scroll_velocity": float,
        "movement_entropy": float,
        "typing_rhythm_variance": float
    }
    
    Returns:
    {
        "fusion_score": float (0.0 to 1.0),
        "pca_x": float,
        "pca_y": float,
        "risk_level": string,
        "raw_anomaly_score": float
    }
    """
    try:
        data = request.get_json()
        
        # Extract features in correct order
        feature_names = list(NORMAL_PROFILE_DATA.keys())
        features = [data.get(f, 0) for f in feature_names]
        
        # Create feature vector
        feature_vector = np.array(features).reshape(1, -1)
        
        # Standardize using fitted scaler
        feature_vector_scaled = scaler.transform(feature_vector)
        
        # Calculate anomaly score using Isolation Forest
        raw_score = isolation_forest.decision_function(feature_vector_scaled)[0]
        
        # Normalize to 0.0-1.0 range (higher = more anomalous)
        # decision_function returns negative values for anomalies
        # We invert and normalize to [0, 1] where 1 = high anomaly
        min_score = -0.4  # Adjusted for better sensitivity
        max_score = 0.4
        fusion_score = 1.0 - ((raw_score - min_score) / (max_score - min_score))
        fusion_score = np.clip(fusion_score, 0.0, 1.0)
        
        # Apply sensitivity boost for extreme deviations
        if raw_score < -0.2:
            fusion_score = min(fusion_score * 1.3, 1.0)
        
        # Calculate PCA coordinates for visualization
        pca_coords = pca.transform(feature_vector_scaled)[0]
        pca_x, pca_y = float(pca_coords[0]), float(pca_coords[1])
        
        # Determine risk level
        if fusion_score <= 0.70:
            risk_level = "TRUSTED"
        elif fusion_score <= 0.85:
            risk_level = "MEDIUM_RISK"
        else:
            risk_level = "HIGH_RISK"
        
        logger.info(f"Score: {fusion_score:.3f} | Risk: {risk_level} | PCA: ({pca_x:.2f}, {pca_y:.2f})")
        
        return jsonify({
            'fusion_score': round(fusion_score, 4),
            'pca_x': round(pca_x, 4),
            'pca_y': round(pca_y, 4),
            'risk_level': risk_level,
            'raw_anomaly_score': round(raw_score, 4)
        })
        
    except Exception as e:
        logger.error(f"Error in score calculation: {str(e)}")
        return jsonify({'error': str(e)}), 400

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'operational',
        'model': 'IsolationForest',
        'features': len(NORMAL_PROFILE_DATA),
        'training_samples': len(TRAINING_DF)
    })

# ============================================================================
# MAIN
# ============================================================================

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
