# BroCode Authentication System

**Advanced Multi-Modal Authentication Platform with Behavioral Biometrics, Facial Recognition & Blockchain Audit Trail**

A production-grade authentication system combining multiple authentication factors including behavioral biometrics, facial recognition, and blockchain-based audit logging with PostgreSQL database persistence.

---

## Features

### Multi-Factor Authentication
- **Traditional Authentication**: Username/password with JWT tokens
- **Behavioral Biometrics**: Continuous authentication via keystroke dynamics, mouse patterns, and scrolling behavior
- **Facial Recognition**: DeepFace-powered face authentication with enrollment and verification
- **Blockchain Audit Trail**: Immutable logging of authentication events on Ethereum-compatible chains

### Machine Learning Pipeline
- **Isolation Forest**: Anomaly detection for behavioral outliers
- **PCA Visualization**: Real-time 2D behavioral fingerprint mapping
- **Fusion Scoring**: Unified anomaly score (0.0 - 1.0)
- **Face Verification**: Deep learning-based facial recognition with multiple backend support

### Database Architecture
- **PostgreSQL**: Robust relational database for user data and authentication records
- **SQLAlchemy ORM**: Type-safe database models with relationships
- **Alembic Migrations**: Version-controlled database schema management
- **JSONB Storage**: Flexible storage for behavioral profiles and face encodings

### Blockchain Integration
- **Smart Contracts**: Solidity-based audit log contract (AuditLog.sol)
- **Web3 Integration**: On-chain anchoring of authentication events
- **Transaction Tracking**: Ethereum transaction hash mapping and verification
- **Immutable Audit Trail**: Tamper-proof authentication event logging

---

## Quick Start

### Prerequisites
- Python 3.8+
- PostgreSQL 12+
- Node.js (for smart contract compilation, optional)
- Ethereum-compatible wallet/node (for blockchain features, optional)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd BroCode_Authentication
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Set up environment variables**
Create a `.env` file in the project root:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/brocode
JWT_SECRET_KEY=your-secret-key-here
FLASK_SECRET_KEY=your-flask-secret-key
ETHEREUM_NODE_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=your-ethereum-private-key  # Optional, for blockchain features
```

5. **Initialize the database**
```bash
# Create database
createdb brocode

# Run migrations
cd database/migrations
alembic upgrade head
cd ../..
```

6. **Run the application**

Choose one of the following based on your needs:

**Basic Behavioral Authentication:**
```bash
python app.py
```

**Enhanced with Database & Blockchain:**
```bash
python app_enhanced.py
```

**Simplified Facial Recognition:**
```bash
python app_simple_face.py
```

7. **Access the application**
```
http://localhost:5000
```

---

## Project Structure

```
BroCode_Authentication/
├── app.py                      # Core behavioral authentication app
├── app_enhanced.py             # Full-featured app with all modules
├── app_simple_face.py          # Simplified facial recognition app
├── requirements.txt            # Python dependencies
├── .env                        # Environment variables (create this)
├── .gitignore                  # Git ignore patterns
│
├── auth/                       # Authentication utilities
│   ├── auth_utils.py          # Password hashing and verification
│   └── jwt_decorator.py       # JWT token decorators
│
├── blockchain/                 # Blockchain integration
│   ├── AuditLog.sol           # Solidity smart contract
│   ├── deploy_contract.py     # Contract deployment script
│   └── onchain.py             # Web3 interaction layer
│
├── database/                   # Database layer
│   ├── __init__.py            # Database session management
│   ├── base.py                # Database configuration
│   ├── models.py              # SQLAlchemy ORM models
│   ├── seed.py                # Database seeding script
│   └── migrations/            # Alembic migrations
│       ├── alembic.ini        # Alembic configuration
│       ├── env.py             # Migration environment
│       └── versions/          # Migration version files
│
├── templates/                  # HTML templates
│   └── index.html             # Main UI with cyber-aesthetic design
│
├── static/                     # Static assets
│   ├── styles.css             # Cyber-aesthetic styling
│   └── script.js              # Frontend behavioral sensor layer
│
├── uploads/                    # User uploaded files (face photos)
│
├── tests/                      # Unit and integration tests
│
└── docs/                       # Documentation
    ├── ARCHITECTURE.md        # System architecture
    ├── SETUP_GUIDE.md         # Detailed setup instructions
    ├── TESTING_GUIDE.md       # Testing procedures
    └── USAGE_GUIDE.md         # User guide
```

---

## Database Models

### User
- `id`: UUID primary key
- `username`: Unique username
- `password_hash`: Bcrypt hashed password
- `face_encoding`: JSONB stored facial encoding
- `face_photo_path`: Path to stored face photo
- `behavioral_profile`: JSONB stored behavioral patterns
- `created_at`: Account creation timestamp
- `last_login`: Last successful login timestamp

### Request
- `id`: UUID primary key
- `user_id`: Foreign key to User
- `created_at`: Request timestamp
- `status`: Authentication status (TRUSTED, MEDIUM_RISK, HIGH_RISK)
- `fusion_score`: Behavioral anomaly score (0.0-1.0)
- `model_version`: ML model version identifier

### Score
- `id`: UUID primary key
- `request_id`: Foreign key to Request
- `features`: JSONB with behavioral features
- `created_at`: Feature capture timestamp

### ModelVersion
- `id`: Auto-increment integer
- `tag`: Unique model version tag
- `created_at`: Model registration timestamp
- `model_sha256`: Model file checksum
- `metadata`: JSONB additional model info

### AuditLog
- `id`: UUID primary key
- `request_id`: Foreign key to Request
- `anchor_hash`: SHA256 hash of audit data
- `tx_hash`: Ethereum transaction hash
- `chain`: Blockchain network identifier
- `created_at`: Audit log timestamp

---

## API Endpoints

### Authentication

#### `POST /api/register`
Register a new user account.

**Request:**
```json
{
  "username": "user123",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user_id": "uuid-here"
}
```

#### `POST /api/login`
Authenticate user and receive JWT token.

**Request:**
```json
{
  "username": "user123",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "token": "jwt-token-here",
  "user_id": "uuid-here"
}
```

### Behavioral Authentication

#### `POST /api/score`
Submit behavioral features and receive anomaly score.

**Request:**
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

### Facial Recognition

#### `POST /api/enroll-face`
Enroll user's face for facial recognition.

**Request:** Multipart form data
- `user_id`: UUID
- `face_image`: Image file (JPEG/PNG)

**Response:**
```json
{
  "message": "Face enrolled successfully",
  "encoding_stored": true
}
```

#### `POST /api/verify-face`
Verify user identity via facial recognition.

**Request:** Multipart form data
- `user_id`: UUID
- `face_image`: Image file (JPEG/PNG)

**Response:**
```json
{
  "verified": true,
  "confidence": 0.95,
  "distance": 0.35
}
```

### Blockchain Audit

#### `POST /api/audit/anchor`
Create blockchain audit log entry.

**Request:**
```json
{
  "request_id": "uuid-here",
  "event_type": "login_success",
  "metadata": {}
}
```

**Response:**
```json
{
  "anchor_hash": "sha256-hash",
  "tx_hash": "0x...",
  "chain": "sepolia"
}
```

#### `GET /api/audit/<request_id>`
Retrieve audit trail for a request.

**Response:**
```json
{
  "audit_logs": [
    {
      "anchor_hash": "...",
      "tx_hash": "0x...",
      "chain": "sepolia",
      "created_at": "2025-01-15T10:30:00Z"
    }
  ]
}
```

---

## How It Works

### 1. User Registration & Enrollment
- User creates account with username/password
- Optional: Enroll facial biometrics via photo upload
- Behavioral profile begins learning from initial interactions

### 2. Continuous Behavioral Monitoring
The JavaScript sensor layer captures:
- **Keystroke Dynamics**: Key press timing, dwell time, flight time
- **Mouse Dynamics**: Click patterns, movement entropy, path efficiency
- **Scroll Dynamics**: Scrolling velocity and acceleration patterns

### 3. Multi-Factor Authentication Flow
1. User enters credentials (username/password)
2. JWT token issued upon successful authentication
3. Facial recognition verification (if enrolled)
4. Continuous behavioral monitoring begins
5. Anomaly scores calculated in real-time
6. Risk-based actions triggered on threshold breach

### 4. Blockchain Audit Trail
- Critical authentication events logged on-chain
- Immutable proof of authentication attempts
- Smart contract stores event hashes
- Transaction receipts provide verification

### 5. Risk-Based Actions

| Fusion Score | Risk Level | Action |
|--------------|------------|--------|
| ≤ 0.70 | **TRUSTED** | Allow access, log as normal |
| 0.70 - 0.85 | **MEDIUM RISK** | Challenge with re-authentication |
| > 0.85 | **HIGH RISK** | Lock session, require full re-authentication |

---

## Configuration

### Database Configuration
Edit `database/base.py` or set `DATABASE_URL` environment variable:
```python
DATABASE_URL = "postgresql://user:pass@localhost:5432/brocode"
```

### JWT Configuration
Set JWT secret in `.env`:
```env
JWT_SECRET_KEY=your-256-bit-secret-key
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
```

### Behavioral Thresholds
Edit `app.py` or `app_enhanced.py`:
```python
RISK_THRESHOLDS = {
    'LOW': 0.70,
    'MEDIUM': 0.85
}
```

### Face Recognition Settings
Configure in application code:
```python
FACE_RECOGNITION_CONFIG = {
    'model': 'VGG-Face',  # Options: VGG-Face, Facenet, OpenFace, DeepFace
    'distance_metric': 'cosine',  # Options: cosine, euclidean
    'threshold': 0.40  # Lower = stricter matching
}
```

### Blockchain Network
Configure in `.env`:
```env
ETHEREUM_NODE_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
CHAIN_ID=11155111  # Sepolia testnet
CONTRACT_ADDRESS=0x...  # Deployed AuditLog contract
```

---

## Running Migrations

### Create a new migration
```bash
cd database/migrations
alembic revision -m "Description of changes"
```

### Apply migrations
```bash
alembic upgrade head
```

### Rollback migration
```bash
alembic downgrade -1
```

### View migration history
```bash
alembic history
```

---

## Deploying Smart Contract

### Compile contract (requires solc)
```bash
python blockchain/deploy_contract.py --compile-only
```

### Deploy to testnet
```bash
python blockchain/deploy_contract.py --network sepolia
```

### Verify deployment
```bash
python blockchain/deploy_contract.py --verify <contract-address>
```

---

## Testing

### Run all tests
```bash
pytest tests/
```

### Run specific test module
```bash
pytest tests/test_auth.py -v
```

### Run with coverage
```bash
pytest --cov=. --cov-report=html tests/
```

---

## Security Considerations

- Store `.env` file securely, never commit to version control
- Use strong JWT secret keys (256-bit minimum)
- Enable HTTPS in production environments
- Regularly rotate JWT tokens and secrets
- Implement rate limiting on authentication endpoints
- Use prepared statements (SQLAlchemy ORM handles this)
- Validate and sanitize all user inputs
- Store face encodings encrypted in production
- Use hardware security modules (HSM) for private keys in production

---

## Tech Stack

**Backend:**
- Python 3.8+
- Flask (web framework)
- SQLAlchemy (ORM)
- PostgreSQL (database)
- Alembic (migrations)

**Machine Learning:**
- Scikit-learn (Isolation Forest, PCA)
- DeepFace (facial recognition)
- TensorFlow (deep learning backend)
- OpenCV (image processing)

**Blockchain:**
- Web3.py (Ethereum interaction)
- Solidity (smart contracts)
- eth-account (account management)

**Security:**
- PyJWT (JWT tokens)
- Bcrypt (password hashing)
- python-dotenv (environment management)

**Frontend:**
- Vanilla JavaScript (ES6+)
- HTML5 Canvas
- Pure CSS3 (cyber-aesthetic design)

---

## Deployment

### Production Checklist
- [ ] Set strong environment variables in `.env`
- [ ] Configure production database (PostgreSQL)
- [ ] Enable HTTPS/SSL certificates
- [ ] Set up reverse proxy (nginx/Apache)
- [ ] Configure CORS for production domains
- [ ] Deploy smart contract to mainnet
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Implement rate limiting
- [ ] Review security headers

### Using Gunicorn
```bash
gunicorn -w 4 -b 0.0.0.0:5000 app_enhanced:app
```

### Using Docker
```bash
docker build -t brocode-auth .
docker run -p 5000:5000 --env-file .env brocode-auth
```

---

## License

MIT License - Free for educational and commercial use.

---

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## Support

For issues and questions:
- GitHub Issues: [Report bugs and feature requests]
- Documentation: See `/docs` folder for detailed guides

---

## Acknowledgments

- DeepFace library for facial recognition
- Scikit-learn for ML algorithms
- Web3.py for blockchain integration
- Flask community for excellent web framework

---

**Built for Security. Designed for Scale. Verified by Behavior.**

*BroCode Authentication System - Multi-Modal Authentication Platform*
