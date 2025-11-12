# ⚡ BroCode Quick Reference

**One-page cheat sheet for the complete system**

---

## 🚀 Instant Start

```bash
# 1. Install
pip install Flask flask-cors numpy pandas scikit-learn

# 2. Run
python app.py

# 3. Open
http://localhost:5000
```

---

## 📁 File Map

```
BroCode_Authentication/
├── app.py              ← Backend + ML models
├── templates/
│   └── index.html      ← UI structure
└── static/
    ├── styles.css      ← Cyber styling
    └── script.js       ← Sensor layer
```

---

## 🎯 8 Features Captured

| # | Feature | Source | Unit |
|---|---------|--------|------|
| 1 | `avg_dwell_ms` | Keystroke | ms |
| 2 | `std_dwell_ms` | Keystroke | ms |
| 3 | `avg_flight_ms` | Keystroke | ms |
| 4 | `std_flight_ms` | Keystroke | ms |
| 5 | `avg_click_speed_ms` | Mouse | ms |
| 6 | `avg_scroll_velocity` | Scroll | px/s |
| 7 | `movement_entropy` | Mouse | ratio |
| 8 | `typing_rhythm_variance` | Keystroke | ratio |

---

## 🚦 Risk Levels

| Score | Level | Color | Action |
|-------|-------|-------|--------|
| ≤ 0.70 | TRUSTED | 🟢 Cyan | Continue |
| 0.70-0.85 | MEDIUM | 🟡 Amber | Modal |
| > 0.85 | HIGH | 🔴 Red | Lockout |

---

## 🎨 Color Codes

```css
--color-bg:        #050505  /* Deep Black */
--color-primary:   #00FFFF  /* Cyan */
--color-secondary: #FF00A0  /* Magenta */
--color-warning:   #FF3300  /* Red */
--color-amber:     #FFB800  /* Amber */
```

---

## 🔌 API Endpoints

### POST /api/score
**Input:** 8 features (JSON)  
**Output:** `{fusion_score, pca_x, pca_y, risk_level}`

### GET /api/pca-cluster
**Output:** Normal behavior cluster coordinates

### GET /api/health
**Output:** System status

---

## 🧠 ML Pipeline

```
Input → StandardScaler → IsolationForest → Normalize → Risk Level
                      ↓
                     PCA → 2D Coordinates
```

---

## ⌨️ Key Functions (script.js)

```javascript
// Main loop
setInterval(sendBehavioralData, 5000)

// Feature calculation
calculateKeystrokeFeatures()
calculateMouseFeatures()
calculateScrollFeatures()

// UI updates
updateGauge(score)
updatePCAVisualization(x, y)
handleRiskActions(level, score)
```

---

## 🎭 Hover Effects

| Element | Effect |
|---------|--------|
| Input | Border glow + shadow |
| Button | Lift + bright glow |
| Panel | Enhanced border |
| Log entry | Cyan + indent |

---

## 🔧 Configuration

### Change update interval (script.js)
```javascript
UPDATE_INTERVAL: 5000  // milliseconds
```

### Change risk thresholds (app.py)
```python
if fusion_score <= 0.70:  # Adjust here
    risk_level = "TRUSTED"
```

### Change port (app.py)
```python
app.run(debug=True, port=5000)  # Change port
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| ModuleNotFoundError | `pip install Flask` |
| Port in use | Change port in app.py |
| No updates | Check browser console (F12) |
| Gauge stuck | Wait 5 seconds for first update |

---

## 📊 Test Checklist

- [ ] Server starts without errors
- [ ] Page loads with cyber UI
- [ ] Typing updates character count
- [ ] Gauge updates after 5 seconds
- [ ] PCA plot shows magenta cluster
- [ ] Hover effects work on all elements
- [ ] Medium risk modal appears
- [ ] High risk lockout triggers

---

## 🎯 Demo Flow (5 min)

1. **Show UI** (30s) → Cyber aesthetic
2. **Explain Tech** (1m) → 8 features, ML models
3. **Type Normal** (1m) → Trusted state
4. **Type Slow** (1m) → Medium risk
5. **Type Erratic** (1m) → High risk lockout
6. **Show Code** (30s) → 4 core files

---

## 📚 Documentation Index

| File | Purpose |
|------|---------|
| README.md | Overview + quick start |
| SETUP_GUIDE.md | Installation steps |
| ARCHITECTURE.md | System design |
| UI_SPECIFICATION.md | Visual details |
| TESTING_GUIDE.md | 23 test cases |
| PROJECT_COMPLETE.md | Final summary |
| QUICK_REFERENCE.md | This file |

---

## 💡 Key Concepts

**Dwell Time:** How long a key is pressed  
**Flight Time:** Time between key releases  
**Movement Entropy:** Mouse path efficiency  
**Isolation Forest:** Anomaly detection algorithm  
**PCA:** Dimensionality reduction for visualization  
**Fusion Score:** Combined anomaly metric (0-1)

---

## 🔑 Important Variables

### Backend (app.py)
```python
NORMAL_PROFILE_DATA  # Training data parameters
scaler               # StandardScaler instance
isolation_forest     # IsolationForest model
pca                  # PCA model
```

### Frontend (script.js)
```javascript
keystrokeData        # Array of keystroke events
mouseData            # Array of mouse events
scrollData           # Array of scroll events
currentPCAPoint      # Current user position
```

---

## 🎨 CSS Classes

```css
.cyber-input         /* Textarea styling */
.cyber-button        /* Button styling */
.panel               /* Panel container */
.console-log         /* Scrolling log */
.status-message      /* Risk message */
.modal               /* Medium risk modal */
.lockout-overlay     /* High risk lockout */
```

---

## 🔄 Data Flow

```
User Types
    ↓
Event Listeners
    ↓
Feature Arrays
    ↓
Calculate Stats (every 5s)
    ↓
POST /api/score
    ↓
ML Processing
    ↓
JSON Response
    ↓
Update UI
```

---

## 📦 Dependencies

```
Flask          # Web framework
flask-cors     # CORS support
numpy          # Numerical computing
pandas         # Data structures
scikit-learn   # ML models
```

---

## ⚡ Performance Tips

1. Mouse events throttled to 100ms
2. Old data pruned (keep last 50)
3. Canvas redraws only on update
4. CSS animations GPU-accelerated

---

## 🎓 Learning Resources

**Keystroke Dynamics:**
- Dwell time = key press duration
- Flight time = inter-key interval

**Isolation Forest:**
- Unsupervised anomaly detection
- Based on decision trees

**PCA:**
- Reduces 8D to 2D
- Preserves variance

---

## 🚨 Common Mistakes

❌ Forgetting to install dependencies  
✅ Run `pip install -r requirements.txt`

❌ Wrong port number  
✅ Check app.py for port setting

❌ Not waiting 5 seconds  
✅ First update takes 5 seconds

❌ Typing too normally  
✅ Type erratically to trigger anomalies

---

## 🏆 Success Indicators

✅ No console errors  
✅ Gauge updates every 5s  
✅ PCA plot shows dots  
✅ Hover effects work  
✅ Risk states trigger  
✅ Animations smooth

---

## 📞 Quick Commands

```bash
# Check Python version
python --version

# List installed packages
pip list

# Start server
python app.py

# Stop server
Ctrl+C

# View logs
# Check terminal output
```

---

## 🎯 Key Metrics

- **Code:** 1,430 lines
- **Features:** 8 behavioral metrics
- **Risk Levels:** 3 tiers
- **Update Rate:** 5 seconds
- **ML Models:** 2 (IF + PCA)
- **API Endpoints:** 3
- **Animations:** 4 types
- **Hover Effects:** 5 elements

---

## 🔗 File Relationships

```
app.py
  ↓ serves
index.html
  ↓ loads
styles.css + script.js
  ↓ calls
app.py /api/score
  ↓ returns
JSON → Updates UI
```

---

## 💻 Browser Console Commands

```javascript
// Check current data
console.log(keystrokeData)
console.log(mouseData)

// Force transmission
sendBehavioralData()

// Check PCA cluster
console.log(pcaNormalCluster)
```

---

## 🎨 Animation Timings

| Animation | Duration | Type |
|-----------|----------|------|
| Scanline | 8s | Infinite loop |
| Glitch | 5s | Interval |
| Shine | 3s | Infinite loop |
| Pulse | 2s | Infinite loop |
| Modal | 0.3s | Once |
| Lockout | 0.4s | Once |

---

## 🔐 Security Notes

- CORS enabled for development
- No persistent storage (MVP)
- Client-side data only
- No authentication (MVP)
- Synthetic training data

---

## 🚀 Next Steps

1. **Test:** Run through TESTING_GUIDE.md
2. **Demo:** Practice 5-minute presentation
3. **Deploy:** Consider cloud hosting
4. **Extend:** Add user authentication
5. **Scale:** Implement database

---

**⚡ QUICK REFERENCE COMPLETE**

*Everything you need on one page*

**Status: 🟢 READY TO USE**
