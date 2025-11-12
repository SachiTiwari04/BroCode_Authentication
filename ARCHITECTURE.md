# 🏗️ BroCode System Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Data Stream │  │ Risk Gauge & │  │  Behavioral  │         │
│  │     Log      │  │    Input     │  │ Fingerprint  │         │
│  │   (Console)  │  │   (Center)   │  │  (PCA Plot)  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                      SENSOR LAYER (JS)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Keystroke   │  │    Mouse     │  │    Scroll    │         │
│  │   Capture    │  │   Capture    │  │   Capture    │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                              ↓                                  │
│                    Feature Calculation                          │
│                    (8 Metrics @ 5s)                             │
└─────────────────────────────────────────────────────────────────┘
                              ↕ HTTP POST
┌─────────────────────────────────────────────────────────────────┐
│                    FLASK API LAYER                              │
│                    /api/score                                   │
│                    /api/pca-cluster                             │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    ML FUSION LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Standard     │→ │  Isolation   │→ │     PCA      │         │
│  │   Scaler     │  │   Forest     │  │  Transform   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                              ↓                                  │
│              Fusion Score + Risk Level                          │
└─────────────────────────────────────────────────────────────────┘
                              ↕ JSON Response
┌─────────────────────────────────────────────────────────────────┐
│                    ADAPTIVE ACTIONS                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Trusted    │  │ Medium Risk  │  │  High Risk   │         │
│  │  (≤ 0.70)    │  │ (0.70-0.85)  │  │   (> 0.85)   │         │
│  │  Green UI    │  │ Amber Modal  │  │ Red Lockout  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
┌─────────────┐
│    USER     │
│   TYPING    │
└──────┬──────┘
       │
       ↓
┌─────────────────────────────────────────────────────────┐
│              EVENT LISTENERS (script.js)                │
├─────────────────────────────────────────────────────────┤
│  • keydown → Record timestamp                           │
│  • keyup   → Calculate dwell time                       │
│  • click   → Calculate click speed                      │
│  • mousemove → Track path (throttled)                   │
│  • scroll  → Calculate velocity                         │
└──────┬──────────────────────────────────────────────────┘
       │
       ↓ (Every 5 seconds)
┌─────────────────────────────────────────────────────────┐
│           FEATURE EXTRACTION (script.js)                │
├─────────────────────────────────────────────────────────┤
│  1. avg_dwell_ms = mean(dwell_times)                    │
│  2. std_dwell_ms = std(dwell_times)                     │
│  3. avg_flight_ms = mean(flight_times)                  │
│  4. std_flight_ms = std(flight_times)                   │
│  5. avg_click_speed_ms = mean(click_speeds)             │
│  6. avg_scroll_velocity = mean(scroll_velocities)       │
│  7. movement_entropy = path_length / straight_distance  │
│  8. typing_rhythm_variance = std_dwell / avg_dwell      │
└──────┬──────────────────────────────────────────────────┘
       │
       ↓ POST /api/score
┌─────────────────────────────────────────────────────────┐
│              BACKEND PROCESSING (app.py)                │
├─────────────────────────────────────────────────────────┤
│  1. Receive JSON feature vector                         │
│  2. Standardize using fitted StandardScaler             │
│  3. Calculate anomaly score (Isolation Forest)          │
│  4. Normalize score to [0.0, 1.0]                       │
│  5. Transform to PCA coordinates (2D)                   │
│  6. Classify risk level (3 tiers)                       │
└──────┬──────────────────────────────────────────────────┘
       │
       ↓ JSON Response
┌─────────────────────────────────────────────────────────┐
│              UI UPDATE (script.js)                      │
├─────────────────────────────────────────────────────────┤
│  • Update circular gauge (color + value)                │
│  • Update status message (text + color)                 │
│  • Update PCA plot (cyan dot position)                  │
│  • Trigger risk actions (modal/lockout)                 │
│  • Add log entry to console                             │
└─────────────────────────────────────────────────────────┘
```

---

## Component Breakdown

### 1. Frontend Layer (HTML/CSS/JS)

#### `index.html` - Structure
- **Header**: System title with glitch effect
- **Dashboard Grid**: 3-column layout (25% | 50% | 25%)
- **Modals**: Medium risk warning, high risk lockout
- **Canvas**: PCA visualization

#### `styles.css` - Presentation
- **Color System**: CSS variables for cyber palette
- **Animations**: Scanlines, glitch, pulse, glow
- **Hover Effects**: All interactive elements
- **Responsive**: Grid adapts to screen size

#### `script.js` - Behavior
- **Event Capture**: 5 listener types
- **State Management**: Global tracking variables
- **API Communication**: Fetch POST/GET
- **Visualization**: Canvas 2D rendering

---

### 2. Backend Layer (Python/Flask)

#### `app.py` - Server & ML

**Routes:**
- `GET /` → Serve index.html
- `POST /api/score` → Calculate fusion score
- `GET /api/pca-cluster` → Return normal cluster
- `GET /api/health` → Health check

**ML Pipeline:**
```python
# Training Phase (On startup)
1. Generate synthetic data (50 samples)
2. Fit StandardScaler
3. Train IsolationForest
4. Fit PCA (2 components)

# Inference Phase (Per request)
1. Standardize incoming features
2. Calculate anomaly score
3. Normalize to [0, 1]
4. Transform to PCA space
5. Classify risk level
```

---

## Feature Engineering Details

### Keystroke Dynamics

```javascript
// Dwell Time
dwell_time = key_up_timestamp - key_down_timestamp

// Flight Time
flight_time = next_key_down - previous_key_up

// Rhythm Variance
rhythm_variance = std(dwell_times) / mean(dwell_times)
```

### Mouse Dynamics

```javascript
// Click Speed
click_speed = current_click_time - previous_click_time

// Movement Entropy
straight_distance = distance(start_point, end_point)
actual_path = sum(distance(point[i], point[i+1]))
entropy = actual_path / straight_distance
```

### Scroll Dynamics

```javascript
// Scroll Velocity
scroll_delta = abs(current_scroll_y - previous_scroll_y)
time_delta = current_time - previous_time
velocity = (scroll_delta / time_delta) * 1000  // px/s
```

---

## ML Model Architecture

### Isolation Forest

**Purpose**: Anomaly detection in 8-dimensional feature space

**Parameters:**
- `contamination=0.1` → Expect 10% anomalies in training
- `n_estimators=100` → 100 decision trees
- `random_state=42` → Reproducibility

**Output:**
- `decision_function()` → Raw anomaly score (negative = anomaly)

### PCA (Principal Component Analysis)

**Purpose**: Dimensionality reduction for visualization

**Parameters:**
- `n_components=2` → Reduce 8D to 2D
- `random_state=42` → Reproducibility

**Output:**
- `transform()` → 2D coordinates (pca_x, pca_y)

### StandardScaler

**Purpose**: Feature normalization

**Method:**
```python
scaled_value = (value - mean) / std_deviation
```

---

## Risk Classification Logic

```python
if fusion_score <= 0.70:
    risk_level = "TRUSTED"
    action = "Continue monitoring"
    
elif 0.70 < fusion_score <= 0.85:
    risk_level = "MEDIUM_RISK"
    action = "Show re-auth modal"
    
else:  # fusion_score > 0.85
    risk_level = "HIGH_RISK"
    action = "Lockout + disable input"
```

---

## Performance Considerations

### Frontend Optimization
- **Mouse throttling**: 100ms to reduce event flood
- **Data pruning**: Keep only last 20-50 entries
- **Canvas caching**: Redraw only on updates

### Backend Optimization
- **Model pre-training**: Load once on startup
- **Vectorized operations**: NumPy for speed
- **Minimal dependencies**: Only essential packages

---

## Security Features

1. **CORS Protection**: Configured for specific origins
2. **Input Validation**: Type checking on API endpoints
3. **Error Handling**: Graceful degradation
4. **Session Isolation**: No persistent storage (MVP)

---

## Extensibility Points

### Easy to Add:
- ✅ Database integration (user profiles)
- ✅ WebSocket for real-time updates
- ✅ Additional sensors (touch, gyroscope)
- ✅ Model retraining pipeline
- ✅ Multi-user support

### Hooks:
- `sendBehavioralData()` → Add new features
- `handleRiskActions()` → Custom actions
- `NORMAL_PROFILE_DATA` → Adjust baselines

---

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | HTML5 | Structure |
| | CSS3 | Styling + Animations |
| | JavaScript (ES6+) | Logic + Sensors |
| | Canvas API | PCA Visualization |
| **Backend** | Python 3.8+ | Runtime |
| | Flask | Web Framework |
| | NumPy | Numerical Computing |
| | Pandas | Data Structures |
| | Scikit-learn | ML Models |
| **Communication** | REST API | HTTP JSON |
| **Deployment** | localhost:5000 | Development Server |

---

## File Size Breakdown

```
app.py              ~200 lines  (Backend + ML)
index.html          ~180 lines  (UI Structure)
styles.css          ~600 lines  (Cyber Aesthetic)
script.js           ~450 lines  (Sensors + Logic)
─────────────────────────────────────────────
TOTAL               ~1,430 lines
```

---

**Architecture Status: 🟢 Production-Ready**

*Modular, scalable, and hackathon-optimized.*
