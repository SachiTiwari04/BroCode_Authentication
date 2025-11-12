# 🎨 BroCode UI Specification

## Visual Design Philosophy

**Theme**: Cyberpunk Terminal / Futuristic Security Console  
**Inspiration**: Sci-fi interfaces, hacker terminals, holographic displays  
**Color Psychology**: Cyan = Trust, Amber = Caution, Red = Danger

---

## Color Palette

```css
Primary Colors:
├─ Background:     #050505  (Deep Black)
├─ Primary:        #00FFFF  (Electric Cyan)
├─ Secondary:      #FF00A0  (High-Contrast Magenta)
├─ Warning:        #FF3300  (Sharp Red)
├─ Success:        #00FF88  (Neon Green)
├─ Amber:          #FFB800  (Alert Yellow)
├─ Text:           #E0E0E0  (Light Gray)
└─ Text Dim:       #808080  (Medium Gray)

Glow Effects:
├─ Cyan Glow:      0 0 10px rgba(0, 255, 255, 0.5)
├─ Magenta Glow:   0 0 10px rgba(255, 0, 160, 0.5)
└─ Red Glow:       0 0 10px rgba(255, 51, 0, 0.6)
```

---

## Typography

**Font Family**: `'Fira Code', 'Courier New', monospace`

**Sizes:**
- Header Title: `2.5rem` (40px)
- Panel Headers: `1rem` (16px)
- Body Text: `0.95rem` (15.2px)
- Console Log: `0.85rem` (13.6px)
- Footer: `0.85rem` (13.6px)

**Effects:**
- Text Shadow: Cyan glow on primary elements
- Letter Spacing: 1-3px for uppercase text
- Text Transform: Uppercase for headers and labels

---

## Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER (Full Width)                     │
│  BROCODE // CONTINUOUS BEHAVIORAL AUTHENTICATION    [● ACTIVE]  │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┬──────────────────────────┬──────────────────────┐
│              │                          │                      │
│  LEFT PANEL  │      CENTER PANEL        │    RIGHT PANEL       │
│   (25%)      │         (50%)            │       (25%)          │
│              │                          │                      │
│ ┌──────────┐ │ ┌──────────────────────┐ │ ┌────────────────┐ │
│ │ DATA     │ │ │   CIRCULAR GAUGE     │ │ │  PCA PLOT      │ │
│ │ STREAM   │ │ │      ╱─────╲         │ │ │  ┌──────────┐  │ │
│ │ LOG      │ │ │     │ 0.45 │         │ │ │  │ ●●●●●    │  │ │
│ │          │ │ │      ╲─────╱         │ │ │  │ ●●●●●  ◉ │  │ │
│ │ [INIT]   │ │ └──────────────────────┘ │ │  │ ●●●●●    │  │ │
│ │ System   │ │                          │ │  └──────────┘  │ │
│ │ init...  │ │ ┌──────────────────────┐ │ │                │ │
│ │          │ │ │ STATUS MESSAGE       │ │ │ Legend:        │ │
│ │ [READY]  │ │ │ BROCODE ACCEPTED     │ │ │ ● Normal       │ │
│ │ Awaiting │ │ └──────────────────────┘ │ │ ◉ Current      │ │
│ │ input... │ │                          │ │                │ │
│ │          │ │ ┌──────────────────────┐ │ └────────────────┘ │
│ │ [SCORE]  │ │ │ ⌨ ACTIVE ZONE        │ │                    │
│ │ 0.4523   │ │ │ ┌──────────────────┐ │ │                    │
│ │ Risk:    │ │ │ │ Type here...     │ │ │                    │
│ │ TRUSTED  │ │ │ │                  │ │ │                    │
│ │          │ │ │ └──────────────────┘ │ │                    │
│ └──────────┘ │ │ 0 chars | 0 keys    │ │                    │
│              │ └──────────────────────┘ │                    │
└──────────────┴──────────────────────────┴────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    FOOTER (Full Width)                          │
│  ML MODEL: Isolation Forest + PCA | SENSORS: K+M+S | UPDATE: 5s │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Header

**Visual Elements:**
- Glitch effect on "BROCODE" text
- Animated scanline overlay
- Pulsing status indicator (green dot)
- Holographic border (cyan glow)

**Hover Effects:**
- None (static header)

**Animations:**
- Glitch: Random transform every 5s
- Shine: Gradient sweep every 3s
- Pulse: Status dot opacity 0.3 ↔ 1.0

---

### 2. Left Panel - Data Stream Log

**Visual Elements:**
- Scrollable console (500px height)
- Monospace font
- Color-coded entries:
  - Success: `#00FF88`
  - Warning: `#FFB800`
  - Error: `#FF3300`
  - Info: `#808080`

**Hover Effects:**
```css
.log-entry:hover {
    color: #00FFFF;
    background: rgba(0, 255, 255, 0.05);
    padding-left: 10px;
    transition: 0.2s ease;
}
```

**Scrollbar Styling:**
- Width: 8px
- Track: Dark transparent
- Thumb: Cyan with glow

---

### 3. Center Panel - Main Interaction

#### A. Circular Gauge

**Visual Elements:**
- SVG circle (200x200px)
- Background ring: Dim cyan
- Progress ring: Dynamic color
  - Green/Cyan: Score ≤ 0.70
  - Amber: Score 0.70-0.85
  - Red: Score > 0.85
- Center text: Large score value

**Animation:**
```css
stroke-dashoffset: 502.65 → (1 - score) * 502.65
transition: 0.5s ease
```

**Hover Effects:**
- None (passive display)

#### B. Status Message

**Visual Elements:**
- Bordered box with background glow
- Dynamic text based on risk level
- Color-coded border and text

**States:**
```css
.status-message {
    /* Trusted */
    border: 1px solid #00FFFF;
    color: #00FFFF;
}

.status-message.warning {
    /* Medium Risk */
    border: 1px solid #FFB800;
    color: #FFB800;
}

.status-message.danger {
    /* High Risk */
    border: 1px solid #FF3300;
    color: #FF3300;
}
```

#### C. Active Input Field

**Visual Elements:**
- Large textarea (6 rows)
- Transparent dark background
- Cyan border (default)
- Monospace font

**Hover Effects:**
```css
.cyber-input:hover {
    border-color: rgba(0, 255, 255, 0.6);
    box-shadow: 0 0 15px rgba(0, 255, 255, 0.2);
}
```

**Focus Effects:**
```css
.cyber-input:focus {
    border-color: #00FFFF;
    box-shadow: 0 0 10px rgba(0, 255, 255, 0.5),
                0 0 20px rgba(0, 255, 255, 0.3);
    background: rgba(0, 0, 0, 0.8);
}
```

**Stats Display:**
- Right-aligned below input
- Real-time counters: chars, keystrokes, mouse events

---

### 4. Right Panel - Behavioral Fingerprint

**Visual Elements:**
- HTML5 Canvas (400x400px)
- Dark background
- Axes: Dim cyan lines
- Normal cluster: Magenta dots (●)
- Current point: Cyan dot with ring (◉)

**Rendering:**
```javascript
// Magenta cluster
ctx.fillStyle = '#FF00A0';
ctx.shadowBlur = 10;
ctx.arc(x, y, 4, 0, Math.PI * 2);

// Current point
ctx.fillStyle = '#00FFFF';
ctx.shadowBlur = 15;
ctx.arc(x, y, 6, 0, Math.PI * 2);
```

**Legend:**
- Two items: Normal (magenta), Current (cyan)
- Colored dots with labels

---

### 5. Panels - General Styling

**Border:**
```css
border: 1px solid rgba(0, 255, 255, 0.3);
box-shadow: inset 0 0 20px rgba(0, 255, 255, 0.05),
            0 0 15px rgba(0, 255, 255, 0.1);
```

**Hover Effect:**
```css
.panel:hover {
    border-color: rgba(0, 255, 255, 0.6);
    box-shadow: inset 0 0 30px rgba(0, 255, 255, 0.08),
                0 0 25px rgba(0, 255, 255, 0.2);
    transition: 0.4s ease;
}
```

---

### 6. Modals & Overlays

#### Medium Risk Modal

**Visual Elements:**
- Full-screen dark overlay (85% opacity)
- Centered modal box
- Amber border with glow
- Warning icon (⚠)
- Re-authenticate button

**Appearance Animation:**
```css
@keyframes modal-appear {
    from {
        opacity: 0;
        transform: scale(0.8);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}
```

**Button Hover:**
```css
.cyber-button:hover {
    background: rgba(0, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.8);
    box-shadow: 0 0 20px rgba(0, 255, 255, 0.4);
    transform: translateY(-2px);
}
```

#### High Risk Lockout Overlay

**Visual Elements:**
- Full-screen red-tinted overlay
- Blur effect (10px)
- Large warning icon (⛔)
- Red border with intense glow
- Pulsing animation

**Appearance Animation:**
```css
@keyframes lockout-appear {
    from {
        opacity: 0;
        transform: scale(0.7) rotate(-5deg);
    }
    to {
        opacity: 1;
        transform: scale(1) rotate(0deg);
    }
}
```

**Icon Pulse:**
```css
@keyframes lockout-pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
}
```

---

### 7. Footer

**Visual Elements:**
- Thin top border (cyan)
- Three info sections separated by pipes
- Small text, dim color

**Hover Effect:**
```css
.footer-info span:hover {
    color: #00FFFF;
    transition: 0.2s ease;
}
```

---

## Animation Catalog

### 1. Scanline Effect
```css
.scanline {
    background: linear-gradient(
        to bottom,
        transparent 50%,
        rgba(0, 255, 255, 0.03) 51%
    );
    animation: scanline-move 8s linear infinite;
}
```

### 2. Glitch Text
```css
@keyframes glitch-text {
    0%, 90%, 100% { transform: translate(0); }
    91% { transform: translate(-2px, 2px); }
    92% { transform: translate(2px, -2px); }
}
```

### 3. Header Shine
```css
@keyframes header-shine {
    0% { left: -100%; }
    100% { left: 200%; }
}
```

### 4. Pulse Indicator
```css
@keyframes pulse-indicator {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
}
```

---

## Responsive Breakpoints

### Desktop (> 1200px)
- Three-column grid: 25% | 50% | 25%
- Full feature display

### Tablet/Small Desktop (≤ 1200px)
```css
.dashboard-grid {
    grid-template-columns: 1fr;
}
```
- Single column stack
- Console log height: 300px

---

## Accessibility Features

1. **Color Contrast**: All text meets WCAG AA standards
2. **Focus Indicators**: Clear cyan outline on interactive elements
3. **Keyboard Navigation**: Tab through all inputs and buttons
4. **Screen Reader**: Semantic HTML with ARIA labels (future enhancement)

---

## Browser Compatibility

**Tested On:**
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

**Required Features:**
- CSS Grid
- CSS Custom Properties
- Canvas API
- Fetch API
- ES6 JavaScript

---

## Performance Metrics

**Target:**
- First Paint: < 1s
- Interactive: < 2s
- Smooth 60fps animations

**Optimizations:**
- CSS animations (GPU-accelerated)
- Throttled mouse events
- Canvas redraw only on data change
- Minimal DOM manipulation

---

## Visual Hierarchy

```
Priority 1 (Most Prominent):
├─ Circular Gauge (large, centered, animated)
└─ Status Message (color-coded, bold)

Priority 2 (Secondary Focus):
├─ Active Input Field (user interaction)
└─ PCA Plot (real-time visualization)

Priority 3 (Supporting Info):
├─ Console Log (historical data)
├─ Header (branding)
└─ Footer (technical details)
```

---

## Design Tokens

```javascript
// Spacing
--spacing-xs: 5px
--spacing-sm: 10px
--spacing-md: 20px
--spacing-lg: 30px

// Border Radius
--radius-sm: 4px
--radius-md: 8px

// Transitions
--transition-fast: 0.2s ease
--transition-medium: 0.4s ease
--transition-slow: 0.6s ease

// Z-Index Layers
--z-base: 1
--z-modal: 10000
--z-lockout: 20000
--z-scanline: 9999
```

---

## UI States Summary

| Component | Default | Hover | Focus | Active |
|-----------|---------|-------|-------|--------|
| **Input** | Dim cyan border | Bright cyan glow | Full glow + dark bg | - |
| **Button** | Transparent + cyan | Bright + lift | - | Pressed down |
| **Panel** | Subtle glow | Enhanced glow | - | - |
| **Log Entry** | Gray text | Cyan + indent | - | - |
| **Gauge** | Cyan ring | - | - | Color change |

---

**UI Status: 🎨 Fully Implemented**

*Every pixel designed for maximum visual impact and usability.*
