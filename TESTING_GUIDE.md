# 🧪 BroCode Testing Guide

## Quick Verification Checklist

Use this guide to verify that all components are working correctly.

---

## ✅ Pre-Flight Checks

### 1. File Structure Verification

Run this command to verify all files exist:

```powershell
ls -Recurse | Select-Object FullName
```

**Expected Files:**
```
✓ app.py
✓ requirements.txt
✓ README.md
✓ SETUP_GUIDE.md
✓ ARCHITECTURE.md
✓ UI_SPECIFICATION.md
✓ IMPLEMENTATION_SUMMARY.md
✓ TESTING_GUIDE.md
✓ start.bat
✓ templates/index.html
✓ static/styles.css
✓ static/script.js
```

### 2. Python Environment Check

```powershell
python --version
pip list | Select-String -Pattern "Flask|numpy|pandas|scikit"
```

**Expected Output:**
```
Python 3.8+ (or higher)
Flask          2.x.x or 3.x.x
numpy          1.24.x+
pandas         2.0.x+
scikit-learn   1.3.x+
```

---

## 🚀 Backend Testing

### Test 1: Server Startup

**Command:**
```powershell
python app.py
```

**Expected Output:**
```
INFO:werkzeug: * Running on http://127.0.0.1:5000
INFO:app:Generated training data: (50, 8)
INFO:app:Isolation Forest model trained
INFO:app:PCA model fitted. Explained variance: [0.xx, 0.xx]
```

**✅ Pass Criteria:**
- No errors in console
- Server starts on port 5000
- ML models load successfully

---

### Test 2: Health Check Endpoint

**Command:**
```powershell
curl http://localhost:5000/api/health
```

**Or in browser:**
```
http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "status": "operational",
  "model": "IsolationForest",
  "features": 8,
  "training_samples": 50
}
```

**✅ Pass Criteria:**
- Status code: 200
- JSON response with correct fields

---

### Test 3: PCA Cluster Endpoint

**Command:**
```powershell
curl http://localhost:5000/api/pca-cluster
```

**Expected Response:**
```json
{
  "cluster": [[x1, y1], [x2, y2], ...],
  "feature_names": ["avg_dwell_ms", "std_dwell_ms", ...]
}
```

**✅ Pass Criteria:**
- 50 coordinate pairs in cluster
- 8 feature names listed

---

### Test 4: Score Endpoint (Manual)

**Command:**
```powershell
curl -X POST http://localhost:5000/api/score `
  -H "Content-Type: application/json" `
  -d '{
    "avg_dwell_ms": 120,
    "std_dwell_ms": 30,
    "avg_flight_ms": 180,
    "std_flight_ms": 45,
    "avg_click_speed_ms": 250,
    "avg_scroll_velocity": 150,
    "movement_entropy": 1.2,
    "typing_rhythm_variance": 0.15
  }'
```

**Expected Response:**
```json
{
  "fusion_score": 0.45,
  "pca_x": -1.23,
  "pca_y": 0.56,
  "risk_level": "TRUSTED",
  "raw_anomaly_score": 0.12
}
```

**✅ Pass Criteria:**
- Status code: 200
- fusion_score between 0.0 and 1.0
- risk_level is one of: TRUSTED, MEDIUM_RISK, HIGH_RISK

---

## 🎨 Frontend Testing

### Test 5: Page Load

**Action:** Open `http://localhost:5000` in browser

**Expected Visual Elements:**
1. ✅ Header with "BROCODE" title (glitch effect)
2. ✅ Three-column layout visible
3. ✅ Console log shows "[INIT] System initialized"
4. ✅ Circular gauge displays "0.00"
5. ✅ Status message: "BROCODE ACCEPTED"
6. ✅ Empty textarea with placeholder
7. ✅ PCA plot canvas visible
8. ✅ Footer with technical info

**✅ Pass Criteria:**
- No console errors (F12 → Console)
- All panels render correctly
- Cyber-aesthetic styling applied

---

### Test 6: Console Log Functionality

**Action:** Check browser console (F12)

**Expected Console Output:**
```
[INIT] BroCode system initialized
[INIT] Loading ML models...
[READY] Behavioral monitoring active
[INFO] Type in the input field to begin...
```

**✅ Pass Criteria:**
- No JavaScript errors
- Initialization messages appear

---

### Test 7: Input Field Interaction

**Action:** Click on the textarea and type "Hello World"

**Expected Behavior:**
1. ✅ Character count updates: "11 characters"
2. ✅ Keystroke count increases
3. ✅ Input field border glows on focus (cyan)
4. ✅ Text appears in monospace font

**✅ Pass Criteria:**
- Stats update in real-time
- No lag or errors

---

### Test 8: Data Transmission (5-Second Interval)

**Action:** Type continuously for 10 seconds

**Expected Behavior:**
1. ✅ After ~5 seconds, console log shows "[TRANSMIT] Sending feature vector..."
2. ✅ Gauge updates with a score (e.g., 0.45)
3. ✅ Status message remains "BROCODE ACCEPTED" (if score < 0.70)
4. ✅ PCA plot shows cyan dot appear
5. ✅ Console log shows "[SCORE] 0.xxxx | Risk: TRUSTED"

**✅ Pass Criteria:**
- Data sent every 5 seconds
- UI updates smoothly
- No network errors

---

### Test 9: Mouse Event Capture

**Action:** Move mouse around the page and click several times

**Expected Behavior:**
1. ✅ Mouse events counter increases
2. ✅ Movement tracked (check console: "totalMouseEvents")

**✅ Pass Criteria:**
- Events captured without lag
- Counter updates

---

### Test 10: Scroll Event Capture

**Action:** Scroll the page up and down

**Expected Behavior:**
1. ✅ Mouse events counter increases
2. ✅ Scroll velocity calculated (check console)

**✅ Pass Criteria:**
- Scroll events registered

---

## 🎯 Risk Level Testing

### Test 11: Trusted State (Default)

**Action:** Type naturally for 15 seconds

**Expected Behavior:**
1. ✅ Gauge shows score ≤ 0.70
2. ✅ Gauge color: Cyan
3. ✅ Status message: "BROCODE ACCEPTED // CONTINUOUS AUTH ACTIVE"
4. ✅ Status message color: Cyan
5. ✅ No modals appear

**✅ Pass Criteria:**
- UI remains in trusted state

---

### Test 12: Medium Risk State (Simulated)

**Action:** Type VERY slowly (1 key every 2 seconds) for 15 seconds

**Expected Behavior:**
1. ✅ Gauge score increases toward 0.70-0.85
2. ✅ Gauge color changes to amber
3. ✅ Status message: "BEHAVIORAL ANOMALY DETECTED"
4. ✅ Amber modal appears with re-auth button
5. ✅ Console log shows "Risk: MEDIUM_RISK"

**✅ Pass Criteria:**
- Modal appears when score > 0.70
- Button hover effect works

---

### Test 13: High Risk State (Simulated)

**Action:** Type extremely erratically (fast bursts, long pauses) for 20 seconds

**Expected Behavior:**
1. ✅ Gauge score exceeds 0.85
2. ✅ Gauge color changes to red
3. ✅ Status message: "CRITICAL THREAT // SESSION TERMINATING"
4. ✅ Red lockout overlay appears
5. ✅ Input field becomes disabled
6. ✅ Console log shows "Risk: HIGH_RISK"

**✅ Pass Criteria:**
- Lockout overlay appears when score > 0.85
- Input disabled
- Lockout icon pulses

---

## 🎨 UI/UX Testing

### Test 14: Hover Effects

**Action:** Hover over each interactive element

**Elements to Test:**
1. ✅ **Input field**: Border brightens, glow increases
2. ✅ **Panels**: Border and shadow enhance
3. ✅ **Re-auth button**: Background brightens, lifts up
4. ✅ **Console log entries**: Text turns cyan, indents
5. ✅ **Footer spans**: Text turns cyan

**✅ Pass Criteria:**
- All hover effects trigger smoothly
- Transitions are 0.2s ease

---

### Test 15: Animations

**Action:** Observe page for 30 seconds

**Expected Animations:**
1. ✅ Scanline moves down the screen (8s loop)
2. ✅ Header glitch effect (every 5s)
3. ✅ Status indicator pulses (2s loop)
4. ✅ Header shine effect (3s loop)

**✅ Pass Criteria:**
- All animations run smoothly
- No performance issues

---

### Test 16: PCA Plot Visualization

**Action:** Type for 10 seconds, watch PCA plot

**Expected Behavior:**
1. ✅ Magenta dots (normal cluster) appear on load
2. ✅ Cyan dot (current point) appears after first score
3. ✅ Cyan dot moves with each update
4. ✅ Cyan dot has glowing ring
5. ✅ Legend shows correct colors

**✅ Pass Criteria:**
- Plot renders correctly
- Cyan dot updates every 5 seconds

---

### Test 17: Responsive Layout

**Action:** Resize browser window

**Expected Behavior:**
1. ✅ At width > 1200px: Three columns visible
2. ✅ At width ≤ 1200px: Single column stack
3. ✅ Console log height adjusts

**✅ Pass Criteria:**
- Layout adapts smoothly
- No horizontal scroll

---

## 🔧 Edge Case Testing

### Test 18: No Typing (Idle State)

**Action:** Leave page open for 30 seconds without typing

**Expected Behavior:**
1. ✅ Gauge remains at 0.00 or updates with default values
2. ✅ Console log shows transmission attempts
3. ✅ No errors in console

**✅ Pass Criteria:**
- System handles no input gracefully

---

### Test 19: Rapid Typing

**Action:** Type as fast as possible for 10 seconds

**Expected Behavior:**
1. ✅ All keystrokes captured
2. ✅ Stats update correctly
3. ✅ No lag or freezing
4. ✅ Score calculated successfully

**✅ Pass Criteria:**
- System handles high-frequency input

---

### Test 20: Network Error Simulation

**Action:** Stop Flask server while page is open

**Expected Behavior:**
1. ✅ Console log shows "[ERROR] ..." message
2. ✅ UI remains functional (no crash)
3. ✅ Gauge doesn't update

**✅ Pass Criteria:**
- Graceful error handling

---

## 📊 Performance Testing

### Test 21: Memory Usage

**Action:** Open browser DevTools → Performance → Record for 60 seconds

**Expected Metrics:**
- Memory: < 100 MB
- CPU: < 20% average
- FPS: 60 (smooth animations)

**✅ Pass Criteria:**
- No memory leaks
- Smooth performance

---

### Test 22: Data Pruning

**Action:** Type continuously for 5 minutes

**Expected Behavior:**
1. ✅ Old data pruned (check console: keystrokeData.length)
2. ✅ Arrays don't grow indefinitely
3. ✅ Performance remains stable

**✅ Pass Criteria:**
- Arrays capped at 50-100 entries

---

## 🎯 Integration Testing

### Test 23: Full User Flow

**Scenario:** New user session

**Steps:**
1. Open page → ✅ Initialization complete
2. Type naturally for 10s → ✅ Trusted state
3. Type slowly for 10s → ✅ Medium risk modal
4. Click re-auth button → ✅ Modal closes
5. Type erratically for 15s → ✅ High risk lockout

**✅ Pass Criteria:**
- Complete flow works end-to-end
- All transitions smooth

---

## 🐛 Known Issues & Workarounds

### Issue 1: Gauge doesn't update immediately
**Cause:** 5-second interval delay  
**Expected:** This is by design

### Issue 2: PCA plot axes not labeled
**Status:** Intentional (minimalist design)  
**Future:** Add axis labels if needed

### Issue 3: Modal re-appears after closing
**Cause:** Score still in medium risk range  
**Expected:** Re-auth should reset score (future feature)

---

## 📝 Test Report Template

```markdown
## Test Session Report

**Date:** [Date]
**Tester:** [Name]
**Browser:** [Chrome/Firefox/Edge]
**Python Version:** [3.x.x]

### Backend Tests
- [ ] Server Startup: PASS/FAIL
- [ ] Health Check: PASS/FAIL
- [ ] PCA Cluster: PASS/FAIL
- [ ] Score Endpoint: PASS/FAIL

### Frontend Tests
- [ ] Page Load: PASS/FAIL
- [ ] Input Interaction: PASS/FAIL
- [ ] Data Transmission: PASS/FAIL
- [ ] Risk States: PASS/FAIL

### UI/UX Tests
- [ ] Hover Effects: PASS/FAIL
- [ ] Animations: PASS/FAIL
- [ ] PCA Plot: PASS/FAIL
- [ ] Responsive: PASS/FAIL

### Notes:
[Any issues or observations]
```

---

## 🚀 Automated Testing (Future)

### Recommended Tools:
- **Backend**: pytest, unittest
- **Frontend**: Jest, Cypress
- **E2E**: Selenium, Playwright

### Example Test Cases:
```python
# test_app.py
def test_health_endpoint():
    response = client.get('/api/health')
    assert response.status_code == 200
    assert response.json['status'] == 'operational'

def test_score_endpoint():
    payload = {...}
    response = client.post('/api/score', json=payload)
    assert 0.0 <= response.json['fusion_score'] <= 1.0
```

---

## ✅ Final Acceptance Criteria

**System is ready for demo when:**

1. ✅ All 23 manual tests pass
2. ✅ No console errors
3. ✅ All animations smooth (60fps)
4. ✅ All hover effects work
5. ✅ Risk states trigger correctly
6. ✅ PCA plot updates in real-time
7. ✅ UI matches specification
8. ✅ Backend responds < 200ms

---

**Testing Status: 🟢 Ready for Validation**

*Comprehensive test suite for production readiness.*
