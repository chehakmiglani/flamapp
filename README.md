# Interactive Bézier Curve with Physics & Sensor Control

## Overview

This project implements an interactive cubic Bézier curve that responds to user input with realistic spring-damping physics. The curve dynamically deforms based on mouse position, simulating a "springy rope" behavior.

All mathematical implementations are built **from scratch** without using prebuilt APIs or libraries for Bézier curves, physics, or animation.

## Mathematical Foundation

### 1. Cubic Bézier Curve

A cubic Bézier curve is defined by 4 control points: P₀, P₁, P₂, P₃

**Curve Evaluation Formula:**
```
B(t) = (1−t)³P₀ + 3(1−t)²tP₁ + 3(1−t)t²P₂ + t³P₃
```

Where t ∈ [0, 1] is a parameter that ranges from 0 (start) to 1 (end).

**Bernstein Basis Polynomials:**
- B₀(t) = (1−t)³
- B₁(t) = 3(1−t)²t
- B₂(t) = 3(1−t)t²
- B₃(t) = t³

**Implementation:** [bezier.js](bezier.js#L1-L70)

The curve is sampled at discrete t values (0, 0.01, 0.02, ..., 1.0) with configurable resolution.

### 2. Tangent Vector Computation

Tangent vectors are derived from the first derivative of the Bézier curve:

**Tangent Derivative Formula:**
```
B'(t) = 3(1−t)²(P₁−P₀) + 6(1−t)t(P₂−P₁) + 3t²(P₃−P₂)
```

This is the derivative of a cubic Bézier, which is itself a **quadratic Bézier curve**.

**Implementation:** [bezier.js](bezier.js#L71-L105)

Tangents are:
1. Computed at regular intervals along the curve
2. Normalized to unit length
3. Scaled for visualization
4. Displayed with arrowheads showing direction

### 3. Spring-Damping Physics Model

The dynamic control points (P₁, P₂) follow a **second-order spring-damping system**:

**Force Equation:**
```
F = -k·(x - x_target) - c·v
```

Where:
- **k** = spring stiffness constant
- **x** = current position
- **x_target** = target position (set by mouse input)
- **c** = damping coefficient
- **v** = velocity

**Acceleration (assuming unit mass):**
```
a = F = -k·(x - x_target) - c·v
```

**Discrete Time Integration (Euler Method):**
```
v(t+Δt) = v(t) + a·Δt
x(t+Δt) = x(t) + v(t)·Δt
```

**Implementation:** [physics.js](physics.js#L83-L145)

#### Parameter Effects:

| Parameter | Range | Effect |
|-----------|-------|--------|
| **Stiffness (k)** | 0.01 - 0.5 | Higher = faster response, more oscillation |
| **Damping (c)** | 0.01 - 0.95 | Higher = slower response, more smoothing |

**Sweet Spot:** k=0.15, c=0.85 provides natural, rope-like behavior.

## Architecture

### Module Structure

```
bezier.js          → Bézier curve mathematics
physics.js         → Spring-damping physics simulation
renderer.js        → Canvas rendering engine
main.js            → Application logic & input handling
index.html         → UI and controls
```

### Class Hierarchy

```
BezierCurve
├── evaluate(t)          // Get point at parameter t
├── tangent(t)           // Get tangent at parameter t
├── sample(resolution)   // Get curve points
└── sampleTangents()     // Get tangents for visualization

SpringDampingController
├── update(target, dt)   // Advance physics by Δt
├── getPosition()        // Current position
├── getVelocity()        // Current velocity magnitude
└── reset(pos)           // Reset to position

CurvePhysicsSimulator
├── update(targetP1, targetP2, dt)  // Update both control points
├── setPhysics(k, c)                 // Configure stiffness/damping
└── reset()                          // Reset curve to initial state

BezierRenderer
├── drawCurve()          // Draw the Bézier path
├── drawControlPoints()  // Draw P₀, P₁, P₂, P₃
├── drawControlLines()   // Draw control polygon
├── drawTangents()       // Draw tangent vectors
└── render()             // Composite render call

InteractiveBezierApp
├── onMouseMove()        // Input handling
├── startAnimationLoop() // 60 FPS render loop
└── updateStats()        // FPS and velocity tracking
```

## Input Handling

### Mouse-Based Control

**Target Calculation:**
```javascript
targetP1 = {
    x: centerX - 100 + (mouseX - centerX) * 0.3,
    y: centerY - 100 + (mouseY - centerY) * 0.5
};

targetP2 = {
    x: centerX + 100 + (mouseX - centerX) * 0.3,
    y: centerY - 100 + (mouseY - centerY) * 0.5
};
```

- Horizontal offset scales P₁ and P₂ together (0.3x)
- Vertical offset affects both points symmetrically (0.5x)
- Mouse leaving canvas resets targets to default

### Gyroscope Support (iOS)

To enable gyroscope on iOS devices, uncomment the CoreMotion section in `main.js`:

```javascript
// Optional: Device motion for iOS
if (window.DeviceMotionEvent && typeof DeviceMotionEvent !== 'undefined' && 
    typeof DeviceMotionEvent.requestPermission === 'function') {
    // Request permission for iOS 13+
    DeviceMotionEvent.requestPermission()
        .then(result => {
            if (result === 'granted') {
                window.addEventListener('devicemotion', handleDeviceMotion);
            }
        })
        .catch(console.error);
}
```

## Rendering Pipeline

### Frame Rendering Order

1. **Clear Canvas** - White background
2. **Draw Grid** - Reference grid (60px spacing)
3. **Draw Curve** - Blue Bézier path (lineWidth=4)
4. **Draw Tangents** - Green tangent vectors at intervals
5. **Draw Control Lines** - Dashed polygon connecting P₀→P₁→P₂→P₃
6. **Draw Control Points** - Colored circles with labels
7. **Draw Velocity Vectors** - (Optional) Magenta velocity arrows

### Performance Considerations

- **Curve Resolution:** Higher = smoother but slower (default: 50 segments)
- **Tangent Resolution:** Number of tangent vectors (default: 10)
- **FPS Target:** 60 FPS using `requestAnimationFrame`
- **Time Clamping:** Δt clamped to max 0.033s to prevent physics instability

## Configuration Options (UI Controls)

| Control | Range | Default | Effect |
|---------|-------|---------|--------|
| Spring Stiffness | 0.01 - 0.5 | 0.15 | Elasticity of the curve |
| Damping | 0.01 - 0.95 | 0.85 | Friction/smoothing |
| Curve Resolution | 10 - 100 | 50 | Sampling density |
| Tangent Scale | 5 - 100 | 30 | Tangent line length |

### Visibility Toggles

- ☑ Show Tangents
- ☑ Show Control Points
- ☑ Show Control Lines
- ☐ Show Velocity Vectors

### Buttons

- **↻ Reset** - Return curve to initial state
- **🎲 Random** - Generate random control point configuration

## Technical Details

### Numerical Integration

The simulator uses **explicit Euler integration** for simplicity:

```javascript
// Update velocity
velocity += acceleration * deltaTime

// Update position
position += velocity * deltaTime
```

**Trade-off:** Simple but less stable than implicit methods. Mitigated by:
- Time step clamping (max 33ms)
- Damping term in force equation
- Reasonable parameter constraints

### Canvas Coordinate System

- **Origin:** Top-left (0, 0)
- **X-axis:** Right
- **Y-axis:** Down
- **Default Endpoints:** P₀ at x=-200, P₃ at x=+200 (relative to center)

### Color Scheme

| Element | Color | Hex |
|---------|-------|-----|
| Curve | Primary Purple | #667eea |
| Fixed Endpoints (P₀, P₃) | Red | #e74c3c |
| Dynamic Controls (P₁, P₂) | Orange | #f39c12 |
| Tangents | Green | #2ecc71 |
| Velocity | Pink | #e91e63 |
| Control Lines | Gray | #95a5a6 |

## Usage

### Running the Application

1. Open `index.html` in a modern web browser
2. Move your mouse over the canvas to control the curve
3. Adjust physics parameters with sliders
4. Toggle visibility options with checkboxes

### Testing Physics Behavior

**Low Stiffness (k=0.05), High Damping (c=0.95):**
- Curve response is slow and heavily smoothed
- Resembles heavy, thick rope

**High Stiffness (k=0.4), Low Damping (c=0.2):**
- Curve responds quickly with visible oscillations
- Resembles stiff, springy material

**Balanced (k=0.15, c=0.85):**
- Natural motion with slight overshoot
- Best visual appeal

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

**Requirements:**
- HTML5 Canvas 2D context
- `requestAnimationFrame` API
- ES6 JavaScript (classes, arrow functions)

## Future Enhancements

1. **Multiple Curves** - Animate interconnected curves
2. **Touch Input** - Support for tablet/mobile drag
3. **Export** - Save curve as SVG or image
4. **Path Animation** - Animate a particle along the curve
5. **Curve Fitting** - Fit Bézier curves to hand-drawn paths
6. **Constraint Forces** - Add collision detection, barriers
7. **Audio Reactivity** - Deform curve based on audio spectrum

## References

- **Bézier Curves:** https://en.wikipedia.org/wiki/B%C3%A9zier_curve
- **Spring Physics:** https://en.wikipedia.org/wiki/Harmonic_oscillator
- **Canvas API:** https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API

## Files

- [index.html](index.html) - UI and page structure
- [bezier.js](bezier.js) - Bézier curve mathematics
- [physics.js](physics.js) - Spring-damping physics
- [renderer.js](renderer.js) - Canvas rendering
- [main.js](main.js) - Application logic
- [README.md](README.md) - This document

## Author Notes

This implementation prioritizes:
1. **Mathematical correctness** - All formulas implemented manually
2. **Code clarity** - Well-documented, modular structure
3. **Visual feedback** - Real-time tangent and velocity visualization
4. **Interactivity** - Smooth 60 FPS response to input
5. **Educational value** - Can be understood and modified by others

The spring-damping model is fundamental to many graphics and game engine systems, making this a valuable reference implementation.
