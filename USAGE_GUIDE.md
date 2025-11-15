# BroCode Enhanced Authentication System - Usage Guide

## 🚀 Project is Now Running!

The enhanced authentication system is live at: **http://localhost:5000**

## ✨ Key Features Implemented

### 1. Registration with Face Capture
- **Webcam Integration**: Captures your face during registration
- **Password Security**: Bcrypt hashing for secure password storage
- **Face Detection**: Validates that a face is visible in the photo
- **Real-time Preview**: See yourself before capturing

### 2. Login with Dual Verification
- **Password Authentication**: Traditional credential check
- **Face Verification**: Compares login face with registered photo
- **OpenCV Face Detection**: Fast and reliable face matching
- **Risk-Based Scoring**: Calculates face similarity score

### 3. Behavioral Learning Popup (Post-Login)
- **Auto-Appears**: Shows 2 seconds after successful login
- **60-Second Learning Period**: Captures your behavioral patterns
- **Live Webcam Monitoring**: Continuous face verification during learning
- **Real-Time Metrics Display**:
  - Patterns captured count
  - Time remaining
  - Face verification status
- **Interactive Learning**: Type, move mouse, scroll naturally
- **Progress Bar**: Visual feedback of learning progress

### 4. Continuous Learning System
- **Pattern Storage**: Keeps last 20 behavioral patterns
- **Profile Building**: Creates average behavioral profile after 3+ patterns
- **Adaptive Scoring**: Future sessions compared against learned profile
- **API Integration**: `/api/learn-pattern` endpoint stores patterns

### 5. Multi-Factor Risk Analysis
The system calculates a fusion score combining:
- **Behavioral Biometrics (60%)**:
  - Keystroke dynamics (dwell time, flight time)
  - Mouse movement patterns
  - Scroll velocity
  - Typing rhythm variance

- **Learned Profile Comparison (40%)**:
  - Deviation from your established patterns
  - Only active after 3+ sessions

- **Face Verification**:
  - Performed during login
  - Periodic checks during sessions
  - OpenCV Haar Cascade detection

### 6. Risk Levels
- **TRUSTED** (Score ≤ 0.60): Normal behavior, full access
- **MEDIUM_RISK** (0.60 - 0.75): Slight deviation, monitoring increased
- **HIGH_RISK** (> 0.75): Significant anomaly, potential lockout

## 📋 How to Use

### First-Time Registration

1. **Open Browser**: Navigate to http://localhost:5000
2. **Click REGISTER Tab**
3. **Enter Credentials**:
   - Choose a unique username
   - Create a secure password
4. **Capture Face**:
   - Allow camera access when prompted
   - Position face in the circular guide
   - Click "CAPTURE FACE" button
   - Review the captured image
   - Click "RETAKE" if needed
5. **Complete Registration**:
   - Click "REGISTER" button
   - Wait for success message
   - Automatically switches to login

### Login Process

1. **Click LOGIN Tab** (if not already there)
2. **Enter Credentials**:
   - Username
   - Password
3. **Capture Face**:
   - Position face in circle
   - Click "CAPTURE FACE"
4. **Click LOGIN**:
   - System verifies password
   - Compares face with registered photo
   - Calculates face similarity score
5. **Access Granted**:
   - Redirects to dashboard
   - Behavioral popup appears after 2 seconds

### Behavioral Learning Session

1. **Popup Appears** automatically after login
2. **60-Second Learning Period**:
   - **Type Naturally**: Use the text area, type anything
   - **Move Mouse**: Normal mouse movements tracked
   - **Scroll Page**: Scroll behavior analyzed
   - **Stay Visible**: Keep face in webcam view
3. **Monitor Progress**:
   - Watch pattern count increase (every 5 seconds)
   - Time remaining countdown
   - Face verification status
   - Progress bar fills up
4. **Complete or Skip**:
   - **Complete Button**: Enabled after 60 seconds
   - **Skip Button**: Exit anytime (less accurate profile)
5. **Confirmation**:
   - Alert confirms profile update
   - System now uses your patterns

### Ongoing Usage

- **Dashboard Access**: Type, click, scroll naturally
- **Real-Time Monitoring**: System tracks your behavior continuously
- **Automatic Learning**: Patterns updated with each session
- **Improved Accuracy**: More sessions = better profile
- **Seamless Security**: Works in the background

## 🔧 Technical Details

### Files Created/Modified

1. **app_simple_face.py**: Enhanced Flask backend with face verification
2. **templates/auth.html**: Login/registration page with webcam
3. **templates/dashboard.html**: Main dashboard (enhanced index.html)
4. **static/behavioral_popup.js**: Behavioral learning popup logic
5. **database/models.py**: Updated with face_encoding and behavioral_profile fields

### API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | GET | Serve auth page |
| `/dashboard` | GET | Serve dashboard (auth required) |
| `/api/register` | POST | Register user with face |
| `/api/login` | POST | Login with password + face |
| `/api/logout` | POST | Logout user |
| `/api/score` | POST | Calculate fusion risk score |
| `/api/learn-pattern` | POST | Store behavioral pattern |
| `/api/session` | GET | Get session info |
| `/api/health` | GET | Health check |
| `/api/pca-cluster` | GET | Get PCA visualization data |

### Database Schema (Enhanced)

```python
User Model:
- id: UUID
- username: String (unique)
- password_hash: String
- face_encoding: JSONB
- face_photo_path: String
- behavioral_profile: JSONB
- created_at: DateTime
- last_login: DateTime
```

### Storage Locations

- **Face Photos**: `uploads/faces/`
- **Temp Files**: `uploads/temp/`
- **User Data**: In-memory (users_db dict)
- **Behavioral Patterns**: In-memory (behavioral_patterns_db dict)

## 🎯 Next Steps

### For Production Deployment:

1. **Database Integration**:
   ```bash
   # Use PostgreSQL instead of in-memory storage
   # Update app to use SQLAlchemy models
   ```

2. **Enhanced Face Recognition**:
   ```bash
   # Optional: Replace OpenCV with DeepFace for better accuracy
   # Requires resolving protobuf compatibility issues
   ```

3. **Security Hardening**:
   - Use environment variables for secrets
   - Enable HTTPS
   - Add rate limiting
   - Implement CSRF protection

4. **Monitoring**:
   - Add logging to files
   - Integrate with monitoring tools
   - Track user analytics

## 🐛 Troubleshooting

### Camera Not Working
- **Check Permissions**: Allow camera access in browser
- **Check Device**: Ensure webcam is connected
- **Try Different Browser**: Chrome/Firefox recommended

### Face Detection Fails
- **Lighting**: Ensure good lighting conditions
- **Position**: Face should be centered in circle
- **Distance**: Not too close or too far from camera
- **Try Again**: Click "RETAKE" and try different angle

### Session Issues
- **Clear Cookies**: Clear browser cookies/cache
- **Restart Server**: Stop and restart Flask app
- **Check Console**: Look for JavaScript errors (F12)

### Performance Issues
- **Close Other Apps**: Free up system resources
- **Check Server Logs**: Look for Python errors
- **Reduce Learning Time**: Modify popup timeout if needed

## 📚 Advanced Features

### Customize Learning Duration
Edit `static/behavioral_popup.js`:
```javascript
// Change from 60 to desired seconds
let timeLeft = 60;
```

### Adjust Risk Thresholds
Edit `app_simple_face.py`:
```python
# Modify risk level cutoffs
if fusion_score <= 0.60:  # Change this
    risk_level = "TRUSTED"
elif fusion_score <= 0.75:  # And this
    risk_level = "MEDIUM_RISK"
```

### Pattern Storage Limit
Edit `app_simple_face.py`:
```python
# Keep only last N patterns (default: 20)
if len(behavioral_patterns_db[username]['patterns']) > 20:
    behavioral_patterns_db[username]['patterns'] = ...
```

## 🎉 Success!

Your enhanced BroCode authentication system is now fully operational with:
- ✅ Face registration and verification
- ✅ Behavioral learning popup
- ✅ Continuous pattern analysis
- ✅ Multi-factor risk scoring
- ✅ Adaptive profile building

Start by registering a new user and experience the complete authentication flow!

**Access the app at: http://localhost:5000**
