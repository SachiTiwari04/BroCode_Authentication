# 🤖 BroCode Behavioral Authentication System

**Elite Cyber-Aesthetic Continuous Authentication Platform**

A production-ready behavioral authentication system that uses Machine Learning to continuously verify user identity through keystroke dynamics, mouse patterns, and scrolling behavior.

---

## 🎯 Features

### 🔐 Multi-Factor Behavioral Biometrics
- **Keystroke Dynamics**: Dwell time, flight time, typing rhythm variance
- **Mouse Dynamics**: Click speed, movement entropy, path efficiency
- **Scroll Dynamics**: Scroll velocity patterns

### 🧠 Machine Learning Pipeline
- **Isolation Forest**: Anomaly detection for behavioral outliers
- **PCA Visualization**: Real-time 2D behavioral fingerprint mapping
- **Fusion Scoring**: Unified anomaly score (0.0 - 1.0)

### 🎨 Cyber-Aesthetic UI
- **Futuristic Terminal Design**: Holographic panels, scanline effects
- **Interactive Hover Effects**: All buttons and inputs with cyber glow
- **Real-time Visualizations**: Circular gauge, PCA plot, console log
- **Adaptive Risk Actions**: Modal warnings and lockout overlays

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- pip

### Installation

1. **Clone or navigate to the project directory**
```bash
cd BroCode_Authentication
```

2. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

3. **Run the Flask server**
```bash
python app.py
```

4. **Open your browser**
```
http://localhost:5000
```

---

## 📁 Project Structure

```
BroCode_Authentication/
├── app.py                 # Flask backend + ML models
├── requirements.txt       # Python dependencies
├── README.md             # This file
├── templates/
│   └── index.html        # Main UI structure
└── static/
    ├── styles.css        # Cyber-aesthetic styling
    └── script.js         # Sensor layer + communication
```

---

## 🎮 How It Works

### 1. **Data Collection (Frontend)**
The JavaScript sensor layer continuously captures:
- **Keystroke Events**: `keydown` and `keyup` timing
- **Mouse Events**: Clicks, movements (throttled), scrolling
- **Feature Calculation**: Statistical aggregation every 5 seconds

### 2. **Feature Extraction**
8 key features are calculated:
- `avg_dwell_ms`: Average key press duration
- `std_dwell_ms`: Standard deviation of dwell times
- `avg_flight_ms`: Average time between key releases
- `std_flight_ms`: Standard deviation of flight times
- `avg_click_speed_ms`: Average time between clicks
- `avg_scroll_velocity`: Average scrolling speed
- `movement_entropy`: Mouse path efficiency ratio
- `typing_rhythm_variance`: Coefficient of variation in typing

### 3. **Fusion Model (Backend)**
- **Standardization**: Features normalized using `StandardScaler`
- **Anomaly Detection**: `IsolationForest` calculates raw anomaly score
- **Normalization**: Score converted to 0.0-1.0 range (higher = more anomalous)
- **PCA Projection**: 2D coordinates for visualization

### 4. **Risk-Based Actions**

| Fusion Score | Risk Level | Action |
|--------------|------------|--------|
| ≤ 0.70 | **TRUSTED** | Display "BROCODE ACCEPTED" in cyan |
| 0.70 - 0.85 | **MEDIUM RISK** | Show amber modal for re-authentication |
| > 0.85 | **HIGH RISK** | Trigger full-screen red lockout overlay |

---

## 🎨 UI Components

### Three-Column Dashboard
- **Left Panel**: Real-time console log of system events
- **Center Panel**: Circular fusion score gauge + active input field
- **Right Panel**: PCA behavioral fingerprint visualization

### Interactive Elements
All buttons, inputs, and panels feature:
- **Hover Effects**: Increased glow intensity and color shift
- **Smooth Transitions**: 0.2s ease animations
- **Cyber Glow**: Box-shadow effects in cyan/magenta

---

## 🔧 Configuration

### Adjust Update Frequency
Edit `static/script.js`:
```javascript
const CONFIG = {
    UPDATE_INTERVAL: 5000,  // Change to desired milliseconds
    // ...
};
```

### Modify Risk Thresholds
Edit `app.py`:
```python
if fusion_score <= 0.70:
    risk_level = "TRUSTED"
elif fusion_score <= 0.85:  # Adjust threshold
    risk_level = "MEDIUM_RISK"
# ...
```

### Customize Synthetic Training Data
Edit `app.py` `NORMAL_PROFILE_DATA` dictionary:
```python
NORMAL_PROFILE_DATA = {
    'avg_dwell_ms': {'mean': 120, 'std': 25},  # Adjust values
    # ...
}
```

---

## 📊 API Endpoints

### `POST /api/score`
**Request Body:**
```json
{
  "avg_dwell_ms": 120.5,
  "std_dwell_ms": 30.2,
  "avg_flight_ms": 180.3,
  "std_flight_ms": 45.1,
  "avg_click_speed_ms": 250.0,
  "avg_scroll_velocity": 150.0,
  "movement_entropy": 1.2,
  "typing_rhythm_variance": 0.15
}
```

**Response:**
```json
{
  "fusion_score": 0.4523,
  "pca_x": -1.234,
  "pca_y": 0.567,
  "risk_level": "TRUSTED",
  "raw_anomaly_score": 0.123
}
```

### `GET /api/pca-cluster`
Returns the normal behavior PCA cluster for visualization.

### `GET /api/health`
Health check endpoint.

---

## 🎯 Hackathon Deployment Tips

1. **Demo Script**: Type naturally for 10-15 seconds to establish baseline
2. **Trigger Anomaly**: Type very slowly or very fast to see risk levels change
3. **Visual Impact**: The cyber UI is designed for maximum visual appeal
4. **Explain ML**: Emphasize the Isolation Forest + PCA fusion approach

---

## 🛠️ Tech Stack

- **Backend**: Python, Flask, Scikit-learn
- **Frontend**: Vanilla JavaScript (ES6+), HTML5 Canvas
- **ML Models**: Isolation Forest, PCA, StandardScaler
- **Styling**: Pure CSS3 with custom cyber-aesthetic

---

## 📝 License

MIT License - Free for hackathon and educational use.

---

## 🚀 Future Enhancements

- [ ] User profile persistence (database)
- [ ] Adaptive model retraining
- [ ] Multi-device fingerprinting
- [ ] WebAuthn integration
- [ ] Mobile touch dynamics

---

**Built for Hackathons. Designed for Impact. Secured by Behavior.**

*BROCODE // CONTINUOUS BEHAVIORAL AUTHENTICATION*
