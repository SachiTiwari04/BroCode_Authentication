/* ============================================================================
   BROCODE BEHAVIORAL AUTHENTICATION - SENSOR LAYER
   Multi-Factor Behavioral Data Collection & Transmission
   ============================================================================ */

// ============================================================================
// GLOBAL STATE & CONFIGURATION
// ============================================================================

const CONFIG = {
    UPDATE_INTERVAL: 5000,  // 5 seconds
    MOUSE_THROTTLE: 100,    // milliseconds
    API_ENDPOINT: '/api/score',
    PCA_ENDPOINT: '/api/pca-cluster'
};

// Enrollment/Auth state
const ENROLL = {
    active: false,
    step: 0,
    total: 5,
    phrase: 'BROCODE-VERIFY',
    ks: [],
    lastDown: 0,
    lastUp: 0,
    samples: [] // array of feature vectors
};

const AUTH = {
    active: false,
    phrase: 'BROCODE-VERIFY',
    ks: [],
    lastDown: 0,
    lastUp: 0
};

// Global tracking variables
let lastClickTime = 0;
let lastKeyDownTime = 0;
let lastKeyUpTime = 0;
let keystrokeData = [];
let mouseData = [];
let scrollData = [];
let mouseMovementPath = [];
let totalKeystrokeCount = 0;
let totalMouseEvents = 0;

// PCA visualization data
let pcaNormalCluster = [];
let currentPCAPoint = { x: 0, y: 0 };
let lastFusionScore = 0;

// =========================================================================
// RE-AUTHENTICATION CHALLENGE STATE
// =========================================================================

const REAUTH = {
    active: false,
    passCount: 0,
    requiredPasses: 2,
    threshold: 0.60,
    timeoutSec: 30,
    timerId: null,
    windowTimerId: null,
    phraseList: [
        'BROCODE-VERIFY',
        'ACCESS-CONTROL',
        'AUTH-RENEWAL',
        'CYBER-SCAN'
    ],
    phrase: 'BROCODE-VERIFY',
    ks: [],
    lastDown: 0,
    lastUp: 0
};

// ============================================================================
// DOM ELEMENTS
// ============================================================================

const elements = {
    input: document.getElementById('behaviorInput'),
    gaugeProgress: document.getElementById('gaugeProgress'),
    gaugeText: document.getElementById('gaugeText'),
    statusMessage: document.getElementById('statusMessage'),
    dataLog: document.getElementById('dataLog'),
    charCount: document.getElementById('charCount'),
    keystrokeCount: document.getElementById('keystrokeCount'),
    mouseEvents: document.getElementById('mouseEvents'),
    pcaCanvas: document.getElementById('pcaCanvas'),
    mediumRiskModal: document.getElementById('mediumRiskModal'),
    lockoutOverlay: document.getElementById('lockoutOverlay'),
    reAuthButton: document.getElementById('reAuthButton'),
    lockoutScore: document.getElementById('lockoutScore'),
    // Re-auth challenge elements
    challengeModal: document.getElementById('challengeModal'),
    challengeInput: document.getElementById('challengeInput'),
    challengePhrase: document.getElementById('challengePhrase'),
    challengeProgress: document.getElementById('challengeProgress'),
    challengeTimer: document.getElementById('challengeTimer'),
    challengeStart: document.getElementById('challengeStart'),
    challengeCancel: document.getElementById('challengeCancel'),
    // Enrollment & Auth
    enrollBtn: document.getElementById('enrollBtn'),
    authBtn: document.getElementById('authBtn'),
    enrollModal: document.getElementById('enrollModal'),
    enrollInput: document.getElementById('enrollInput'),
    enrollPhrase: document.getElementById('enrollPhrase'),
    enrollStart: document.getElementById('enrollStart'),
    enrollSave: document.getElementById('enrollSave'),
    enrollCancel: document.getElementById('enrollCancel'),
    enrollStep: document.getElementById('enrollStep'),
    enrollHint: document.getElementById('enrollHint'),
    authModal: document.getElementById('authModal'),
    authInput: document.getElementById('authInput'),
    authPhrase: document.getElementById('authPhrase'),
    authStart: document.getElementById('authStart'),
    authVerify: document.getElementById('authVerify'),
    authCancel: document.getElementById('authCancel')
};

// ============================================================================
// KEYSTROKE DYNAMICS LISTENERS
// ============================================================================

elements.input.addEventListener('keydown', (e) => {
    const currentTime = performance.now();
    
    // Calculate flight time (time between key releases and presses)
    const flightTime = lastKeyUpTime > 0 ? currentTime - lastKeyUpTime : 0;
    
    keystrokeData.push({
        key: e.key,
        downTime: currentTime,
        flightTime: flightTime
    });
    
    lastKeyDownTime = currentTime;
    totalKeystrokeCount++;
    updateInputStats();
});

elements.input.addEventListener('keyup', (e) => {
    const currentTime = performance.now();
    
    // Find the matching keydown event
    const keystroke = keystrokeData.find(k => 
        k.key === e.key && k.downTime === lastKeyDownTime && !k.dwellTime
    );
    
    if (keystroke) {
        // Calculate dwell time (key press duration)
        keystroke.dwellTime = currentTime - keystroke.downTime;
        keystroke.upTime = currentTime;
    }
    lastKeyUpTime = currentTime;
});

function openEnrollModal() {
    ENROLL.active = false; ENROLL.step = 0; ENROLL.samples = []; ENROLL.ks = []; ENROLL.lastDown = 0; ENROLL.lastUp = 0;
    elements.enrollStep && (elements.enrollStep.textContent = '0');
    elements.enrollSave && (elements.enrollSave.disabled = true);
    elements.enrollInput && (elements.enrollInput.value = '');
    elements.enrollModal?.classList.remove('hidden');
    // disable main input to avoid noise
    elements.input.disabled = true;
}

function startEnrollment() {
    ENROLL.active = true;
    elements.enrollInput?.focus();
    elements.enrollSave && (elements.enrollSave.disabled = false);
    addLogEntry('[ENROLL] Started enrollment', 'info');
}

function cancelEnrollment() {
    ENROLL.active = false; elements.enrollModal?.classList.add('hidden'); elements.input.disabled = false;
    addLogEntry('[ENROLL] Canceled', 'warning');
}

function saveEnrollmentSample() {
    const typed = elements.enrollInput?.value.trim() || '';
    if (typed !== ENROLL.phrase) { elements.enrollHint && (elements.enrollHint.textContent = 'Phrase mismatch'); return; }
    const feats = calculateKeystrokeFeaturesFrom(ENROLL.ks);
    if (!feats) { elements.enrollHint && (elements.enrollHint.textContent = 'Type the full phrase'); return; }
    ENROLL.samples.push(feats);
    ENROLL.step += 1;
    elements.enrollStep && (elements.enrollStep.textContent = String(ENROLL.step));
    elements.enrollInput && (elements.enrollInput.value = '');
    ENROLL.ks = []; ENROLL.lastDown = 0; ENROLL.lastUp = 0;
    addLogEntry(`[ENROLL] Captured sample ${ENROLL.step}/5`, 'success');
    if (ENROLL.step >= ENROLL.total) {
        // compute baseline
        const baseline = computeBaseline(ENROLL.samples);
        localStorage.setItem('brocode_baseline', JSON.stringify(baseline));
        ENROLL.active = false; elements.enrollModal?.classList.add('hidden'); elements.input.disabled = false;
        addLogEntry('[ENROLL] Baseline saved', 'success');
    }
}

function openAuthModal() {
    AUTH.active = false; AUTH.ks = []; AUTH.lastDown = 0; AUTH.lastUp = 0; elements.authInput && (elements.authInput.value = '');
    elements.authVerify && (elements.authVerify.disabled = true);
    elements.authModal?.classList.remove('hidden');
    elements.input.disabled = true;
}

function startAuth() {
    const baseline = loadBaseline();
    if (!baseline) { addLogEntry('[AUTH] No baseline. Please enroll first.', 'error'); return; }
    AUTH.active = true; elements.authVerify && (elements.authVerify.disabled = false); elements.authInput?.focus();
    addLogEntry('[AUTH] Started authentication', 'info');
}

function cancelAuth() {
    AUTH.active = false; elements.authModal?.classList.add('hidden'); elements.input.disabled = false;
}

function verifyAuth() {
    const typed = elements.authInput?.value.trim() || '';
    if (typed !== AUTH.phrase) { addLogEntry('[AUTH] Phrase mismatch', 'warning'); return; }
    const feats = calculateKeystrokeFeaturesFrom(AUTH.ks);
    if (!feats) { addLogEntry('[AUTH] Not enough keystroke data', 'warning'); return; }
    const baseline = loadBaseline();
    if (!baseline) { addLogEntry('[AUTH] No baseline found', 'error'); return; }
    const score = baselineDistance(feats, baseline);
    addLogEntry(`[AUTH] Baseline distance: ${score.toFixed(2)}`, score <= baseline.threshold ? 'success' : 'warning');
    if (score <= baseline.threshold) {
        // success
        elements.authModal?.classList.add('hidden'); elements.input.disabled = false; AUTH.active = false;
        addLogEntry('[AUTH] BROCODE ACCEPTED', 'success');
    } else {
        // fail → challenge
        elements.authModal?.classList.add('hidden'); AUTH.active = false;
        openChallengeModal();
    }
}

// ============================================================================
// MOUSE DYNAMICS LISTENERS
// ============================================================================

// Click speed tracking
document.addEventListener('click', (e) => {
    const currentTime = performance.now();
    const clickSpeed = lastClickTime > 0 ? currentTime - lastClickTime : 0;
    
    mouseData.push({
        type: 'click',
        x: e.clientX,
        y: e.clientY,
        timestamp: currentTime,
        clickSpeed: clickSpeed
    });
    
    lastClickTime = currentTime;
    totalMouseEvents++;
    updateInputStats();
});

// Mouse movement tracking (throttled)
let lastMouseMoveTime = 0;
document.addEventListener('mousemove', (e) => {
    const currentTime = performance.now();
    
    if (currentTime - lastMouseMoveTime > CONFIG.MOUSE_THROTTLE) {
        mouseMovementPath.push({
            x: e.clientX,
            y: e.clientY,
            timestamp: currentTime
        });
        
        lastMouseMoveTime = currentTime;
        totalMouseEvents++;
    }
});

// Scroll velocity tracking
let lastScrollTime = 0;
let lastScrollY = 0;
document.addEventListener('scroll', (e) => {
    const currentTime = performance.now();
    const currentScrollY = window.scrollY;
    
    if (lastScrollTime > 0) {
        const timeDelta = currentTime - lastScrollTime;
        const scrollDelta = Math.abs(currentScrollY - lastScrollY);
        const scrollVelocity = scrollDelta / timeDelta * 1000; // pixels per second
        
        scrollData.push({
            velocity: scrollVelocity,
            timestamp: currentTime
        });
    }
    
    lastScrollTime = currentTime;
    lastScrollY = currentScrollY;
    totalMouseEvents++;
});

// ============================================================================
// FEATURE CALCULATION FUNCTIONS
// ============================================================================

function calculateKeystrokeFeatures() {
    const validKeystrokes = keystrokeData.filter(k => k.dwellTime && k.flightTime);
    
    if (validKeystrokes.length === 0) {
        return {
            avg_dwell_ms: 120,
            std_dwell_ms: 30,
            avg_flight_ms: 180,
            std_flight_ms: 45,
            typing_rhythm_variance: 0.15
        };
    }
    
    const dwellTimes = validKeystrokes.map(k => k.dwellTime);
    const flightTimes = validKeystrokes.map(k => k.flightTime).filter(f => f > 0);
    
    const avg_dwell = mean(dwellTimes);
    const std_dwell = standardDeviation(dwellTimes);
    const avg_flight = flightTimes.length > 0 ? mean(flightTimes) : 180;
    const std_flight = flightTimes.length > 0 ? standardDeviation(flightTimes) : 45;
    
    // Typing rhythm variance (coefficient of variation)
    const rhythm_variance = std_dwell / avg_dwell;
    
    return {
        avg_dwell_ms: avg_dwell,
        std_dwell_ms: std_dwell,
        avg_flight_ms: avg_flight,
        std_flight_ms: std_flight,
        typing_rhythm_variance: rhythm_variance
    };
}

function calculateMouseFeatures() {
    const clickSpeeds = mouseData
        .filter(m => m.type === 'click' && m.clickSpeed > 0)
        .map(m => m.clickSpeed);
    
    const avg_click_speed = clickSpeeds.length > 0 ? mean(clickSpeeds) : 250;
    
    // Calculate movement entropy (path efficiency)
    let movement_entropy = 1.2;
    if (mouseMovementPath.length > 2) {
        const straightLineDistance = distance(
            mouseMovementPath[0],
            mouseMovementPath[mouseMovementPath.length - 1]
        );
        
        let actualPathLength = 0;
        for (let i = 1; i < mouseMovementPath.length; i++) {
            actualPathLength += distance(mouseMovementPath[i - 1], mouseMovementPath[i]);
        }
        
        if (straightLineDistance > 0) {
            movement_entropy = actualPathLength / straightLineDistance;
        }
    }
    
    return {
        avg_click_speed_ms: avg_click_speed,
        movement_entropy: movement_entropy
    };
}

function calculateScrollFeatures() {
    const velocities = scrollData.map(s => s.velocity);
    const avg_scroll_velocity = velocities.length > 0 ? mean(velocities) : 150;
    
    return {
        avg_scroll_velocity: avg_scroll_velocity
    };
}

// ============================================================================
// STATISTICAL HELPER FUNCTIONS
// ============================================================================

function mean(arr) {
    if (arr.length === 0) return 0;
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
}

function standardDeviation(arr) {
    if (arr.length === 0) return 0;
    const avg = mean(arr);
    const squareDiffs = arr.map(val => Math.pow(val - avg, 2));
    return Math.sqrt(mean(squareDiffs));
}

function distance(p1, p2) {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

// ============================================================================
// DATA TRANSMISSION & SCORING
// ============================================================================

async function sendBehavioralData() {
    try {
        // Pause normal telemetry during re-auth challenge
        if (REAUTH.active) {
            return;
        }
        // Calculate all features
        const keystrokeFeatures = calculateKeystrokeFeatures();
        const mouseFeatures = calculateMouseFeatures();
        const scrollFeatures = calculateScrollFeatures();
        // Update live stats pre-request (confidence uses last score)
        updateTypingStatsFromFeatures(keystrokeFeatures);
        
        // Assemble feature vector
        const featureVector = {
            ...keystrokeFeatures,
            ...mouseFeatures,
            ...scrollFeatures
        };
        
        // Log to console
        addLogEntry(`[TRANSMIT] Sending feature vector...`, 'success');
        
        // Send to backend
        const response = await fetch(CONFIG.API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(featureVector)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const result = await response.json();
        lastFusionScore = result.fusion_score || 0;
        // Update stats again with latest score-based confidence
        updateTypingStatsFromFeatures(keystrokeFeatures);
        
        // Update UI with results
        updateGauge(result.fusion_score);
        updateStatusMessage(result.risk_level, result.fusion_score);
        updatePCAVisualization(result.pca_x, result.pca_y);
        handleRiskActions(result.risk_level, result.fusion_score);
        
        // Log result
        addLogEntry(
            `[SCORE] ${result.fusion_score.toFixed(4)} | Risk: ${result.risk_level}`,
            result.risk_level === 'TRUSTED' ? 'success' : 
            result.risk_level === 'MEDIUM_RISK' ? 'warning' : 'error'
        );
        
        // Clear old data (keep last 20 entries)
        if (keystrokeData.length > 50) {
            keystrokeData = keystrokeData.slice(-20);
        }
        if (mouseData.length > 50) {
            mouseData = mouseData.slice(-20);
        }
        if (mouseMovementPath.length > 100) {
            mouseMovementPath = mouseMovementPath.slice(-50);
        }
        if (scrollData.length > 50) {
            scrollData = scrollData.slice(-20);
        }
        
    } catch (error) {
        console.error('Error sending behavioral data:', error);
        addLogEntry(`[ERROR] ${error.message}`, 'error');
    }
}

// ============================================================================
// UI UPDATE FUNCTIONS
// ============================================================================

function updateGauge(score) {
    // Update gauge progress (502.65 is circumference of r=80 circle)
    const circumference = 502.65;
    const offset = circumference - (score * circumference);
    elements.gaugeProgress.style.strokeDashoffset = offset;
    
    // Update gauge text
    elements.gaugeText.textContent = score.toFixed(2);
    
    // Update gauge color based on risk
    if (score <= 0.70) {
        elements.gaugeProgress.style.stroke = '#00FFFF';
    } else if (score <= 0.85) {
        elements.gaugeProgress.style.stroke = '#FFB800';
    } else {
        elements.gaugeProgress.style.stroke = '#FF3300';
    }
}

function updateStatusMessage(riskLevel, score) {
    const statusText = elements.statusMessage.querySelector('.status-text');
    
    // Remove all status classes
    elements.statusMessage.classList.remove('warning', 'danger');
    
    if (riskLevel === 'TRUSTED') {
        statusText.textContent = 'BROCODE ACCEPTED // CONTINUOUS AUTH ACTIVE';
    } else if (riskLevel === 'MEDIUM_RISK') {
        elements.statusMessage.classList.add('warning');
        statusText.textContent = 'BEHAVIORAL ANOMALY DETECTED // VERIFICATION REQUIRED';
    } else if (riskLevel === 'HIGH_RISK') {
        elements.statusMessage.classList.add('danger');
        statusText.textContent = 'CRITICAL THREAT // SESSION TERMINATING';
    }
}

function handleRiskActions(riskLevel, score) {
    if (riskLevel === 'MEDIUM_RISK') {
        // Show medium risk modal
        elements.mediumRiskModal.classList.remove('hidden');
    } else if (riskLevel === 'HIGH_RISK') {
        // Show lockout overlay
        elements.lockoutScore.textContent = score.toFixed(4);
        elements.lockoutOverlay.classList.remove('hidden');
        
        // Disable input
        elements.input.disabled = true;
    } else {
        // Hide modals if risk is back to normal
        elements.mediumRiskModal.classList.add('hidden');
    }
}

function addLogEntry(message, type = 'info') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = `${new Date().toLocaleTimeString()} ${message}`;
    
    elements.dataLog.appendChild(entry);
    
    // Auto-scroll to bottom
    elements.dataLog.scrollTop = elements.dataLog.scrollHeight;
    
    // Keep only last 100 entries
    while (elements.dataLog.children.length > 100) {
        elements.dataLog.removeChild(elements.dataLog.firstChild);
    }
}

function updateInputStats() {
    elements.charCount.textContent = elements.input.value.length;
    elements.keystrokeCount.textContent = totalKeystrokeCount;
    elements.mouseEvents.textContent = totalMouseEvents;
}

// ============================================================================
// PCA VISUALIZATION
// ============================================================================

async function loadPCACluster() {
    try {
        const response = await fetch(CONFIG.PCA_ENDPOINT);
        const data = await response.json();
        pcaNormalCluster = data.cluster;
        drawPCAPlot();
    } catch (error) {
        console.error('Error loading PCA cluster:', error);
    }
}

function updatePCAVisualization(pcaX, pcaY) {
    currentPCAPoint = { x: pcaX, y: pcaY };
    drawPCAPlot();
}

function drawPCAPlot() {
    const canvas = elements.pcaCanvas;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate bounds
    const allX = pcaNormalCluster.map(p => p[0]).concat([currentPCAPoint.x]);
    const allY = pcaNormalCluster.map(p => p[1]).concat([currentPCAPoint.y]);
    
    const minX = Math.min(...allX) - 1;
    const maxX = Math.max(...allX) + 1;
    const minY = Math.min(...allY) - 1;
    const maxY = Math.max(...allY) + 1;
    
    const scaleX = (canvas.width - 40) / (maxX - minX);
    const scaleY = (canvas.height - 40) / (maxY - minY);
    
    function toCanvasX(x) {
        return 20 + (x - minX) * scaleX;
    }
    
    function toCanvasY(y) {
        return canvas.height - 20 - (y - minY) * scaleY;
    }
    
    // Draw axes
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(toCanvasX(0), 0);
    ctx.lineTo(toCanvasX(0), canvas.height);
    ctx.moveTo(0, toCanvasY(0));
    ctx.lineTo(canvas.width, toCanvasY(0));
    ctx.stroke();
    
    // Draw normal cluster (magenta)
    ctx.fillStyle = '#FF00A0';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#FF00A0';
    
    pcaNormalCluster.forEach(point => {
        ctx.beginPath();
        ctx.arc(toCanvasX(point[0]), toCanvasY(point[1]), 4, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Draw current point (cyan)
    if (currentPCAPoint.x !== 0 || currentPCAPoint.y !== 0) {
        ctx.fillStyle = '#00FFFF';
        ctx.shadowColor = '#00FFFF';
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.arc(
            toCanvasX(currentPCAPoint.x),
            toCanvasY(currentPCAPoint.y),
            6,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // Draw ring around current point
        ctx.strokeStyle = '#00FFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
            toCanvasX(currentPCAPoint.x),
            toCanvasY(currentPCAPoint.y),
            10,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }
    
    ctx.shadowBlur = 0;
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================

elements.reAuthButton.addEventListener('click', () => {
    elements.mediumRiskModal.classList.add('hidden');
    openChallengeModal();
});

// Difficulty mode controls
document.getElementById('modeRelaxed')?.addEventListener('click', () => setMode('relaxed'));
document.getElementById('modeNormal')?.addEventListener('click', () => setMode('normal'));
document.getElementById('modeStrict')?.addEventListener('click', () => setMode('strict'));

// Enrollment/Auth buttons
elements.enrollBtn?.addEventListener('click', openEnrollModal);
elements.authBtn?.addEventListener('click', openAuthModal);

// Attach once; recording only when REAUTH.active
elements.challengeInput && elements.challengeInput.addEventListener('keydown', (e) => {
    if (!REAUTH.active) return;
    const t = performance.now();
    const flightTime = REAUTH.lastUp > 0 ? t - REAUTH.lastUp : 0;
    REAUTH.ks.push({ key: e.key, downTime: t, flightTime });
    REAUTH.lastDown = t;
});

elements.challengeInput && elements.challengeInput.addEventListener('keyup', (e) => {
    if (!REAUTH.active) return;
    const t = performance.now();
    // match most recent without dwell
    for (let i = REAUTH.ks.length - 1; i >= 0; i--) {
        const k = REAUTH.ks[i];
        if (!k.dwellTime && k.key === e.key) {
            k.dwellTime = t - k.downTime;
            k.upTime = t;
            break;
        }
    }
    REAUTH.lastUp = t;
});

elements.challengeStart && elements.challengeStart.addEventListener('click', startChallenge);
elements.challengeCancel && elements.challengeCancel.addEventListener('click', cancelChallenge);

// Enrollment listeners
elements.enrollStart?.addEventListener('click', startEnrollment);
elements.enrollCancel?.addEventListener('click', cancelEnrollment);
elements.enrollSave?.addEventListener('click', saveEnrollmentSample);
elements.enrollInput?.addEventListener('keydown', (e) => {
    if (!ENROLL.active) return;
    const t = performance.now();
    const flight = ENROLL.lastUp > 0 ? t - ENROLL.lastUp : 0;
    ENROLL.ks.push({ key: e.key, downTime: t, flightTime: flight });
    ENROLL.lastDown = t;
});
elements.enrollInput?.addEventListener('keyup', (e) => {
    if (!ENROLL.active) return;
    const t = performance.now();
    for (let i = ENROLL.ks.length - 1; i >= 0; i--) {
        const k = ENROLL.ks[i];
        if (!k.dwellTime && k.key === e.key) { k.dwellTime = t - k.downTime; k.upTime = t; break; }
    }
    ENROLL.lastUp = t;
});

// Authentication listeners
elements.authStart?.addEventListener('click', startAuth);
elements.authCancel?.addEventListener('click', cancelAuth);
elements.authVerify?.addEventListener('click', verifyAuth);
elements.authInput?.addEventListener('keydown', (e) => {
    if (!AUTH.active) return;
    const t = performance.now();
    const flight = AUTH.lastUp > 0 ? t - AUTH.lastUp : 0;
    AUTH.ks.push({ key: e.key, downTime: t, flightTime: flight });
    AUTH.lastDown = t;
});
elements.authInput?.addEventListener('keyup', (e) => {
    if (!AUTH.active) return;
    const t = performance.now();
    for (let i = AUTH.ks.length - 1; i >= 0; i--) {
        const k = AUTH.ks[i];
        if (!k.dwellTime && k.key === e.key) { k.dwellTime = t - k.downTime; k.upTime = t; break; }
    }
    AUTH.lastUp = t;
});

// =========================================================================
// RE-AUTHENTICATION CHALLENGE FUNCTIONS
// =========================================================================

function openChallengeModal() {
    if (!elements.challengeModal) return;
    // Prepare
    REAUTH.active = false;
    REAUTH.passCount = 0;
    REAUTH.ks = [];
    REAUTH.lastDown = 0;
    REAUTH.lastUp = 0;
    REAUTH.phrase = REAUTH.phraseList[Math.floor(Math.random() * REAUTH.phraseList.length)];
    if (elements.challengePhrase) {
        const label = elements.challengePhrase.querySelector('.status-text');
        if (label) label.textContent = REAUTH.phrase;
    }
    if (elements.challengeProgress) elements.challengeProgress.textContent = `0/${REAUTH.requiredPasses} verified windows`;
    if (elements.challengeTimer) elements.challengeTimer.textContent = `${REAUTH.timeoutSec}s`;
    if (elements.challengeInput) elements.challengeInput.value = '';
    // Show
    elements.challengeModal.classList.remove('hidden');
    // Enforce lock: disable main input immediately
    elements.input.disabled = true;
}

function startChallenge() {
    if (REAUTH.active) return;
    REAUTH.active = true;
    addLogEntry('[AUTH] Challenge started', 'warning');
    // Disable main input during challenge
    elements.input.disabled = true;
    if (elements.challengeInput) elements.challengeInput.focus();
    // Start countdown timer
    let remaining = REAUTH.timeoutSec;
    clearInterval(REAUTH.timerId);
    REAUTH.timerId = setInterval(() => {
        remaining -= 1;
        if (elements.challengeTimer) elements.challengeTimer.textContent = `${Math.max(remaining, 0)}s`;
        if (remaining <= 0) {
            clearInterval(REAUTH.timerId);
            escalateLockout('Challenge timed out');
        }
    }, 1000);
    // Evaluate every 2s for fast feedback
    clearInterval(REAUTH.windowTimerId);
    REAUTH.windowTimerId = setInterval(evaluateChallengeWindow, 2000);
}

function cancelChallenge() {
    addLogEntry('[AUTH] Challenge canceled', 'error');
    // Keep enforcement: do not re-enable input on cancel
    elements.challengeModal.classList.add('hidden');
}

async function evaluateChallengeWindow() {
    try {
        if (!REAUTH.active) return;
        if (!elements.challengeInput) return;
        const typed = elements.challengeInput.value.trim();
        // Need some keystrokes to evaluate
        const feats = calculateKeystrokeFeaturesFrom(REAUTH.ks);
        if (!feats) return;
        const payload = {
            avg_dwell_ms: feats.avg_dwell_ms,
            std_dwell_ms: feats.std_dwell_ms,
            avg_flight_ms: feats.avg_flight_ms,
            std_flight_ms: feats.std_flight_ms,
            typing_rhythm_variance: feats.typing_rhythm_variance,
            // Defaults to neutralize non-keystroke factors
            avg_click_speed_ms: 250,
            avg_scroll_velocity: 150,
            movement_entropy: 1.2
        };
        const res = await fetch(CONFIG.API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result = await res.json();
        const typedOk = (typed === REAUTH.phrase);
        const pass = typedOk && (result.fusion_score <= REAUTH.threshold);
        addLogEntry(`[AUTH] Window score ${result.fusion_score.toFixed(3)} | typed-ok=${typedOk}`, pass ? 'success' : 'warning');
        // Reset window buffer for next check
        REAUTH.ks = [];
        if (pass) {
            REAUTH.passCount += 1;
            if (elements.challengeProgress) elements.challengeProgress.textContent = `${REAUTH.passCount}/${REAUTH.requiredPasses} verified windows`;
            elements.challengeInput.value = '';
            if (REAUTH.passCount >= REAUTH.requiredPasses) {
                endChallengeSuccess();
            }
        }
    } catch (err) {
        addLogEntry(`[AUTH ERROR] ${err.message}`, 'error');
    }
}

function endChallengeSuccess() {
    clearInterval(REAUTH.timerId);
    clearInterval(REAUTH.windowTimerId);
    REAUTH.active = false;
    elements.challengeModal.classList.add('hidden');
    elements.input.disabled = false;
    elements.input.focus();
    addLogEntry('[AUTH] Re-authentication successful', 'success');
}

function escalateLockout(reason = 'Challenge failed') {
    clearInterval(REAUTH.timerId);
    clearInterval(REAUTH.windowTimerId);
    REAUTH.active = false;
    elements.challengeModal.classList.add('hidden');
    addLogEntry(`[LOCKOUT] ${reason}`, 'error');
    // Show lockout for 10s, then hide it (no auto-retry)
    elements.lockoutScore.textContent = '—';
    elements.lockoutOverlay.classList.remove('hidden');
    setTimeout(() => {
        elements.lockoutOverlay.classList.add('hidden');
        // User can manually retry via the medium risk modal
        elements.mediumRiskModal.classList.remove('hidden');
    }, 10000);
}

function calculateKeystrokeFeaturesFrom(ks) {
    const valid = ks.filter(k => k.dwellTime && (k.flightTime !== undefined));
    if (valid.length === 0) return null;
    const dwell = valid.map(k => k.dwellTime);
    const flight = valid.map(k => k.flightTime).filter(f => f > 0);
    const avg_dwell = mean(dwell);
    const std_dwell = standardDeviation(dwell);
    const avg_flight = flight.length > 0 ? mean(flight) : 180;
    const std_flight = flight.length > 0 ? standardDeviation(flight) : 45;
    const rhythm_variance = std_dwell / (avg_dwell || 1);
    return {
        avg_dwell_ms: avg_dwell,
        std_dwell_ms: std_dwell,
        avg_flight_ms: avg_flight,
        std_flight_ms: std_flight,
        typing_rhythm_variance: rhythm_variance
    };
}

// =========================================================================
// BASELINE COMPUTATION, PERSISTENCE, AND DISTANCE
// =========================================================================

function computeBaseline(samples) {
    // samples: array of feature objects
    const feats = ['avg_dwell_ms', 'std_dwell_ms', 'avg_flight_ms', 'std_flight_ms', 'typing_rhythm_variance'];
    const means = {};
    const stds = {};
    for (const f of feats) {
        const arr = samples.map(s => Number(s[f]) || 0);
        means[f] = mean(arr);
        stds[f] = standardDeviation(arr);
    }
    // Adaptive threshold from within-sample distances
    const tempBaseline = { means, stds };
    const dists = samples.map(s => baselineDistance(s, tempBaseline)).filter(d => isFinite(d));
    const mu = dists.length ? mean(dists) : 0;
    const sd = dists.length ? standardDeviation(dists) : 0;
    let thr = mu + 2 * sd;
    thr = Math.max(1.6, Math.min(thr, 3.5));
    const baseline = {
        phrase: ENROLL.phrase,
        means,
        stds,
        threshold: thr,
        sampleCount: samples.length
    };
    return baseline;
}

function loadBaseline() {
    try {
        const raw = localStorage.getItem('brocode_baseline');
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) {
        addLogEntry(`[BASELINE] Load error: ${e.message}`, 'error');
        return null;
    }
}

function baselineDistance(current, baseline) {
    // Average absolute z-score across selected features
    if (!baseline || !baseline.means || !baseline.stds) return Infinity;
    const feats = ['avg_dwell_ms', 'std_dwell_ms', 'avg_flight_ms', 'std_flight_ms', 'typing_rhythm_variance'];
    const floors = { avg_dwell_ms: 8, std_dwell_ms: 6, avg_flight_ms: 12, std_flight_ms: 8, typing_rhythm_variance: 0.02 };
    const eps = 1e-6;
    const zs = feats.map(f => {
        const mu = Number(baseline.means[f]) || 0;
        const sd = Math.max(Number(baseline.stds[f]) || 0, floors[f] || eps);
        const x = Number(current[f]) || 0;
        return Math.abs((x - mu) / sd);
    });
    return mean(zs);
}

// =========================================================================
// LIVE STATS + MODE MANAGEMENT
// =========================================================================

function getTypingSpeed(windowSec = 5) {
    const now = performance.now();
    const threshold = now - windowSec * 1000;
    const count = keystrokeData.filter(k => k.downTime >= threshold).length;
    return +(count / windowSec).toFixed(1);
}

function updateTypingStatsFromFeatures(ksf) {
    if (!ksf) return;
    const speed = getTypingSpeed(5);
    const dwell = Math.round(ksf.avg_dwell_ms || 0);
    const flight = Math.round(ksf.avg_flight_ms || 0);
    const confidencePct = Math.max(0, Math.min(100, Math.round((1 - lastFusionScore) * 100)));
    const s = {
        speedEl: document.getElementById('statTypingSpeed'),
        dwellEl: document.getElementById('statAvgDwell'),
        flightEl: document.getElementById('statAvgFlight'),
        confEl: document.getElementById('statConfidence')
    };
    if (s.speedEl) s.speedEl.textContent = String(speed);
    if (s.dwellEl) s.dwellEl.textContent = String(dwell);
    if (s.flightEl) s.flightEl.textContent = String(flight);
    if (s.confEl) s.confEl.textContent = `${confidencePct}%`;
}

function setMode(mode) {
    if (mode === 'relaxed') {
        REAUTH.threshold = 0.70;
        REAUTH.requiredPasses = 1;
        addLogEntry('[MODE] Relaxed: threshold 0.70, 1 pass', 'info');
    } else if (mode === 'strict') {
        REAUTH.threshold = 0.50;
        REAUTH.requiredPasses = 3;
        addLogEntry('[MODE] Strict: threshold 0.50, 3 passes', 'warning');
    } else {
        REAUTH.threshold = 0.60;
        REAUTH.requiredPasses = 2;
        addLogEntry('[MODE] Normal: threshold 0.60, 2 passes', 'success');
    }
    if (elements.challengeProgress && REAUTH.passCount === 0) {
        elements.challengeProgress.textContent = `0/${REAUTH.requiredPasses} verified windows`;
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

function init() {
    addLogEntry('[INIT] BroCode system initialized', 'success');
    addLogEntry('[INIT] Loading ML models...', 'info');
    
    // Load PCA cluster data
    loadPCACluster();
    
    // Start periodic data transmission
    setInterval(sendBehavioralData, CONFIG.UPDATE_INTERVAL);
    
    addLogEntry('[READY] Behavioral monitoring active', 'success');
    addLogEntry('[INFO] Type in the input field to begin...', 'info');
}

// Start the system when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
