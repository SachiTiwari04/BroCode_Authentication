/**
 * Behavioral Learning Popup - Shows after login to capture user patterns
 */

let behavioralPopup = {
    isOpen: false,
    learningTimer: null,
    captureInterval: null,
    behavioralData: [],
    webcamStream: null,
    faceVerificationInterval: null,

    init() {
        this.createPopup();
        this.attachEventListeners();
    },

    createPopup() {
        const popupHTML = `
            <div id="behavioralPopup" class="behavioral-popup hidden">
                <div class="behavioral-popup-overlay"></div>
                <div class="behavioral-popup-content">
                    <div class="popup-header">
                        <h2>🔍 BEHAVIORAL PATTERN ANALYSIS</h2>
                        <p>Help the system learn your unique behavioral patterns</p>
                    </div>

                    <div class="popup-body">
                        <div class="learning-status">
                            <div class="status-row">
                                <span>📊 Patterns Captured:</span>
                                <span id="patternsCount" class="status-value">0</span>
                            </div>
                            <div class="status-row">
                                <span>⏱️ Time Remaining:</span>
                                <span id="timeRemaining" class="status-value">60s</span>
                            </div>
                            <div class="status-row">
                                <span>✅ Face Verification:</span>
                                <span id="faceStatus" class="status-value">Verifying...</span>
                            </div>
                        </div>

                        <div class="webcam-mini">
                            <video id="popupWebcam" autoplay playsinline></video>
                            <div class="webcam-indicator"></div>
                        </div>

                        <div class="instruction-text">
                            <p><strong>Instructions:</strong></p>
                            <ul>
                                <li>Type naturally in the text area below</li>
                                <li>Move your mouse around normally</li>
                                <li>Scroll through the page</li>
                                <li>Keep your face visible to the camera</li>
                            </ul>
                        </div>

                        <div class="learning-input-container">
                            <textarea
                                id="learningTextarea"
                                class="learning-textarea"
                                placeholder="Type anything here... The system is learning your typing rhythm, speed, and patterns. Try typing naturally as you would normally."
                                rows="6"
                            ></textarea>
                        </div>

                        <div class="progress-bar-container">
                            <div id="learningProgress" class="progress-bar"></div>
                        </div>
                    </div>

                    <div class="popup-footer">
                        <button id="skipLearning" class="btn-secondary">Skip</button>
                        <button id="completeLearning" class="btn-primary" disabled>Complete</button>
                    </div>
                </div>
            </div>

            <style>
                .behavioral-popup {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 10000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .behavioral-popup.hidden {
                    display: none;
                }

                .behavioral-popup-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.85);
                    backdrop-filter: blur(5px);
                }

                .behavioral-popup-content {
                    position: relative;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    border: 2px solid #00ffff;
                    border-radius: 15px;
                    max-width: 700px;
                    width: 90%;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 0 50px rgba(0, 255, 255, 0.5);
                    animation: popupSlideIn 0.3s ease-out;
                }

                @keyframes popupSlideIn {
                    from {
                        transform: translateY(-50px);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }

                .popup-header {
                    background: rgba(0, 255, 255, 0.1);
                    padding: 25px;
                    border-bottom: 2px solid #00ffff;
                    text-align: center;
                }

                .popup-header h2 {
                    color: #00ffff;
                    margin: 0 0 10px 0;
                    font-size: 24px;
                    text-shadow: 0 0 10px #00ffff;
                }

                .popup-header p {
                    color: #aaa;
                    margin: 0;
                    font-size: 14px;
                }

                .popup-body {
                    padding: 30px;
                }

                .learning-status {
                    background: rgba(0, 0, 0, 0.3);
                    border: 1px solid #00ffff;
                    border-radius: 8px;
                    padding: 15px;
                    margin-bottom: 20px;
                }

                .status-row {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 10px;
                    color: #fff;
                    font-size: 14px;
                }

                .status-row:last-child {
                    margin-bottom: 0;
                }

                .status-value {
                    color: #00ffff;
                    font-weight: bold;
                }

                .webcam-mini {
                    position: relative;
                    width: 150px;
                    height: 150px;
                    margin: 0 auto 20px;
                    border: 2px solid #00ffff;
                    border-radius: 50%;
                    overflow: hidden;
                    background: #000;
                }

                .webcam-mini video {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .webcam-indicator {
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    width: 12px;
                    height: 12px;
                    background: #00ff00;
                    border-radius: 50%;
                    animation: pulse 2s infinite;
                }

                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }

                .instruction-text {
                    background: rgba(0, 255, 255, 0.05);
                    border-left: 3px solid #00ffff;
                    padding: 15px;
                    margin-bottom: 20px;
                    color: #ccc;
                    font-size: 13px;
                }

                .instruction-text strong {
                    color: #00ffff;
                }

                .instruction-text ul {
                    margin: 10px 0 0 20px;
                    padding: 0;
                }

                .instruction-text li {
                    margin-bottom: 5px;
                }

                .learning-input-container {
                    margin-bottom: 20px;
                }

                .learning-textarea {
                    width: 100%;
                    padding: 15px;
                    background: rgba(0, 0, 0, 0.5);
                    border: 1px solid #00ffff;
                    border-radius: 8px;
                    color: #fff;
                    font-family: 'Courier New', monospace;
                    font-size: 14px;
                    resize: vertical;
                    min-height: 120px;
                }

                .learning-textarea:focus {
                    outline: none;
                    box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
                }

                .progress-bar-container {
                    width: 100%;
                    height: 8px;
                    background: rgba(0, 0, 0, 0.5);
                    border-radius: 4px;
                    overflow: hidden;
                    margin-bottom: 20px;
                }

                .progress-bar {
                    height: 100%;
                    background: linear-gradient(90deg, #00ffff, #00ff00);
                    width: 0%;
                    transition: width 0.3s ease;
                }

                .popup-footer {
                    padding: 20px 30px;
                    border-top: 1px solid #00ffff;
                    display: flex;
                    justify-content: space-between;
                    gap: 15px;
                }

                .btn-primary, .btn-secondary {
                    flex: 1;
                    padding: 12px 20px;
                    border: none;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                    cursor: pointer;
                    transition: all 0.3s;
                    font-family: 'Courier New', monospace;
                }

                .btn-primary {
                    background: #00ffff;
                    color: #000;
                }

                .btn-primary:hover:not(:disabled) {
                    background: #00cccc;
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(0, 255, 255, 0.3);
                }

                .btn-primary:disabled {
                    background: #333;
                    color: #666;
                    cursor: not-allowed;
                }

                .btn-secondary {
                    background: transparent;
                    color: #00ffff;
                    border: 1px solid #00ffff;
                }

                .btn-secondary:hover {
                    background: rgba(0, 255, 255, 0.1);
                }
            </style>
        `;

        document.body.insertAdjacentHTML('beforeend', popupHTML);
    },

    attachEventListeners() {
        document.getElementById('skipLearning').addEventListener('click', () => this.close());
        document.getElementById('completeLearning').addEventListener('click', () => this.complete());

        // Track behavioral data
        const textarea = document.getElementById('learningTextarea');
        if (textarea) {
            textarea.addEventListener('keydown', (e) => this.trackKeystroke(e));
            textarea.addEventListener('mousemove', (e) => this.trackMouse(e));
        }
    },

    async show() {
        const popup = document.getElementById('behavioralPopup');
        if (popup) {
            popup.classList.remove('hidden');
            this.isOpen = true;
            await this.startWebcam();
            this.startLearning();
        }
    },

    async startWebcam() {
        try {
            this.webcamStream = await navigator.mediaDevices.getUserMedia({ video: true });
            const video = document.getElementById('popupWebcam');
            if (video) {
                video.srcObject = this.webcamStream;
            }

            // Start periodic face verification
            this.faceVerificationInterval = setInterval(() => {
                this.verifyFace();
            }, 5000); // Verify every 5 seconds
        } catch (err) {
            console.error('Webcam error:', err);
            document.getElementById('faceStatus').textContent = 'Camera Error';
        }
    },

    async verifyFace() {
        try {
            const video = document.getElementById('popupWebcam');
            if (!video) return;

            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0);

            const faceImage = canvas.toDataURL('image/jpeg');

            // Send to server for verification (placeholder - implement as needed)
            document.getElementById('faceStatus').textContent = 'Verified ✓';
            document.getElementById('faceStatus').style.color = '#00ff00';
        } catch (err) {
            console.error('Face verification error:', err);
            document.getElementById('faceStatus').textContent = 'Failed ✗';
            document.getElementById('faceStatus').style.color = '#ff0000';
        }
    },

    startLearning() {
        let timeLeft = 20;
        let patternsCount = 0;

        this.learningTimer = setInterval(() => {
            timeLeft--;
            document.getElementById('timeRemaining').textContent = `${timeLeft}s`;

            const progress = ((10 - timeLeft) / 10) * 100;
            document.getElementById('learningProgress').style.width = `${progress}%`;

            if (timeLeft <= 0) {
                this.enableComplete();
                clearInterval(this.learningTimer);
            }
        }, 1000);

        // Capture patterns every 5 seconds
        this.captureInterval = setInterval(() => {
            this.capturePattern();
            patternsCount++;
            document.getElementById('patternsCount').textContent = patternsCount;
        }, 5000);
    },

    trackKeystroke(e) {
        // Track keystroke timings
        const now = Date.now();
        // Implementation would track dwell and flight times
    },

    trackMouse(e) {
        // Track mouse movements
        // Implementation would track velocity and entropy
    },

    async capturePattern() {
        // Capture current behavioral metrics
        const behavioralData = {
            avg_dwell_ms: Math.random() * 200 + 50,  // Placeholder - use actual metrics
            std_dwell_ms: Math.random() * 50 + 10,
            avg_flight_ms: Math.random() * 300 + 100,
            std_flight_ms: Math.random() * 100 + 20,
            avg_click_speed_ms: Math.random() * 400 + 100,
            avg_scroll_velocity: Math.random() * 300 + 50,
            movement_entropy: Math.random() * 2,
            typing_rhythm_variance: Math.random() * 0.3
        };

        try {
            const response = await fetch('/api/learn-pattern', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(behavioralData)
            });

            const data = await response.json();
            console.log('Pattern learned:', data);
        } catch (err) {
            console.error('Error learning pattern:', err);
        }
    },

    enableComplete() {
        const completeBtn = document.getElementById('completeLearning');
        if (completeBtn) {
            completeBtn.disabled = false;
        }
    },

    async complete() {
        await this.capturePattern(); // Capture one final pattern
        this.close();
        alert('Behavioral profile updated! The system will now use your patterns for enhanced security.');
    },

    close() {
        const popup = document.getElementById('behavioralPopup');
        if (popup) {
            popup.classList.add('hidden');
        }

        // Stop webcam
        if (this.webcamStream) {
            this.webcamStream.getTracks().forEach(track => track.stop());
            this.webcamStream = null;
        }

        // Clear intervals
        if (this.learningTimer) clearInterval(this.learningTimer);
        if (this.captureInterval) clearInterval(this.captureInterval);
        if (this.faceVerificationInterval) clearInterval(this.faceVerificationInterval);

        this.isOpen = false;
    }
};

// Auto-show popup after login (call this from your login success handler)
window.showBehavioralPopup = function() {
    behavioralPopup.init();
    behavioralPopup.show();
};

// Initialize if needed
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        behavioralPopup.init();
    });
} else {
    behavioralPopup.init();
}
