# BroCode Enhanced Authentication System

## Features Implemented

### 1. **User Registration with Face Capture**
- Webcam integration for capturing user face during registration
- Secure password hashing
- Face photo storage for verification

### 2. **Login with Dual Authentication**
- Password verification
- Real-time face verification using DeepFace
- Face matching score calculation
- Session management

### 3. **Behavioral Analysis Popup**
- Appears automatically after successful login
- 60-second learning period
- Captures behavioral patterns:
  - Keystroke dynamics (typing speed, rhythm)
  - Mouse movements
  - Scroll patterns
- Real-time face verification during learning
- Progress tracking

### 4. **Continuous Learning System**
- Stores up to 20 recent behavioral patterns per user
- Calculates average behavioral profile
- Compares future sessions against learned profile
- Adaptive risk scoring

### 5. **Multi-Factor Risk Analysis**
- **Behavioral Score** (70%): Keystroke + Mouse + Scroll dynamics
- **Face Verification Score** (30%): Real-time face matching
- **Profile-Based Score** (40% when available): Comparison with learned patterns
- **Final Fusion Score**: Combined risk assessment

### 6. **Risk Levels**
- **TRUSTED**: Score ≤ 0.60 (Low risk)
- **MEDIUM_RISK**: Score 0.60-0.75 (Moderate risk)
- **HIGH_RISK**: Score > 0.75 (High risk)

## How to Run

### Start the Enhanced Server:
```bash
python app_enhanced.py
```

### Access the Application:
```
http://localhost:5000
```

## User Workflow

### First Time Users:

1. **Register**
   - Click "REGISTER" tab
   - Enter username and password
   - Capture your face photo
   - Click "REGISTER"

2. **Login**
   - Click "LOGIN" tab
   - Enter credentials
   - Capture face for verification
   - Click "LOGIN"

3. **Behavioral Learning**
   - After login, a popup appears
   - Type naturally for 60 seconds
   - Move mouse and scroll
   - Keep face visible to camera
   - System learns your unique patterns

4. **Continuous Authentication**
   - System monitors your behavior in real-time
   - Compares against learned profile
   - Verifies face periodically
   - Calculates risk scores continuously

## API Endpoints

- `POST /api/register` - Register new user with face
- `POST /api/login` - Login with password + face
- `POST /api/logout` - Logout user
- `POST /api/score` - Calculate fusion anomaly score
- `POST /api/learn-pattern` - Store behavioral pattern
- `GET /api/session` - Get current session info
- `GET /api/health` - Health check

## Security Features

1. **Password Security**: Bcrypt hashing
2. **Face Verification**: DeepFace with VGG-Face model
3. **Behavioral Biometrics**: Isolation Forest anomaly detection
4. **Session Management**: Flask sessions with secure cookies
5. **Continuous Monitoring**: Real-time risk assessment
6. **Adaptive Learning**: Profile updates with each session

## Technologies Used

- **Backend**: Flask, Python
- **ML Models**:
  - Isolation Forest (Behavioral anomaly detection)
  - PCA (Dimensionality reduction)
  - DeepFace/VGG-Face (Face recognition)
- **Frontend**: HTML5, CSS3, JavaScript
- **Computer Vision**: OpenCV, TensorFlow
- **Image Processing**: Pillow

## Notes

- First-time users need to complete the 60-second learning period for optimal accuracy
- Face verification requires good lighting and clear camera view
- Behavioral patterns improve with more sessions
- System stores patterns in-memory (replace with database for production)

## Future Enhancements

- PostgreSQL database integration
- Blockchain audit logging
- Multi-device support
- Enhanced anti-spoofing
- Voice biometrics
- Gait analysis
