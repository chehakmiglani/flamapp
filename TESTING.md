# Testing & Demonstration Guide

## Quick Start (Web Version)

### Option 1: Direct Browser Opening
```
1. Open index.html in any modern web browser (Chrome, Firefox, Safari, Edge)
2. That's it! The app runs immediately
```

### Option 2: Local Web Server (For Better Experience)

#### Windows (PowerShell)
```powershell
cd C:\Users\Dell\flam
python -m http.server 8000
# Open http://localhost:8000 in browser
```

#### macOS/Linux
```bash
cd ~/path/to/flam
python3 -m http.server 8000
# Open http://localhost:8000 in browser
```

#### Using Node.js
```bash
npx http-server
# Open http://localhost:8080 in browser
```

---

## Feature Demonstrations

### 1. Basic Curve Control
**Duration:** 10 seconds

1. Open the application
2. Move your mouse slowly from left to right across the canvas
3. Observe the curve following your movement with a smooth spring animation
4. Watch the tangent vectors (green lines) rotate as the curve bends

**Expected Result:**
- Curve deforms smoothly
- Tangent vectors always point in the direction of motion
- No jittering or abrupt changes

### 2. Physics Parameter Testing
**Duration:** 15 seconds

1. Set Stiffness slider to **0.4** (stiff)
2. Move mouse rapidly in a circle
3. Observe quick, responsive curve movement with oscillations
4. Now set Stiffness to **0.05** (soft)
5. Move mouse again
6. Observe slow, delayed response

**Expected Result:**
- Higher stiffness = faster response
- Lower stiffness = slower, smoother motion

### 3. Damping Effect
**Duration:** 10 seconds

1. Set Stiffness to **0.3**
2. Set Damping to **0.2** (bouncy)
3. Make a quick mouse movement and stop
4. Observe overshooting and oscillation
5. Increase Damping to **0.95** (smooth)
6. Repeat the same movement
7. Observe smooth, no-overshoot motion

**Expected Result:**
- Low damping = bouncy, oscillating response
- High damping = smooth, settled response

### 4. Curve Resolution
**Duration:** 5 seconds

1. Set Curve Resolution to **10** (low)
2. Observe the curve appears more angular/polygonal
3. Increase to **100** (high)
4. Observe the curve becomes smoother

**Expected Result:**
- Resolution affects visual smoothness
- FPS should remain consistent

### 5. Tangent Visualization
**Duration:** 10 seconds

1. Check "Show Tangents"
2. Increase Tangent Scale to **80**
3. Move mouse in a figure-8 pattern
4. Observe tangent vectors always perpendicular to curve shape

**Expected Result:**
- Tangents point in the direction of curve motion
- Tangent length scales with scale parameter
- Arrowheads show direction of increasing t

### 6. Control Point Visibility
**Duration:** 5 seconds

1. Toggle "Show Control Lines" on/off
2. Toggle "Show Control Points" on/off
3. Notice the dashed lines connecting P₀→P₁→P₂→P₃

**Expected Result:**
- Control polygon provides reference frame
- Control points clearly labeled P₀, P₁, P₂, P₃
- P₀ and P₃ (endpoints) are red, P₁ and P₂ (dynamic) are orange

### 7. Velocity Vector Display
**Duration:** 10 seconds

1. Check "Show Velocity Vectors"
2. Move mouse smoothly left to right
3. Observe pink arrows at P₁ and P₂
4. Watch velocity magnitude decrease as you slow down

**Expected Result:**
- Velocity vectors show direction and magnitude
- Vector length correlates with speed of motion
- Vectors align with actual position change

### 8. Random Generation
**Duration:** 10 seconds

1. Click the **🎲 Random** button several times
2. Each click generates new control point configuration
3. Move mouse to animate the new curve
4. Click again for different shape

**Expected Result:**
- Each random curve is different
- Physics parameters still apply
- Curve is always smooth and continuous

### 9. Reset Functionality
**Duration:** 5 seconds

1. Move mouse to create curved shape
2. Click **↻ Reset** button
3. Observe curve returns to default shape
4. Velocity shows 0

**Expected Result:**
- Curve returns to initial state
- Physics state is cleared
- Ready for new interaction

### 10. FPS Monitoring
**Duration:** 30 seconds

1. Check the Statistics panel (right sidebar)
2. Observe FPS value
3. Move mouse rapidly
4. Adjust parameters
5. FPS should remain stable at 60

**Expected Result:**
- FPS stays consistent at 60
- No frame drops during heavy interaction
- Smooth animation throughout

---

## Performance Benchmarks

| Metric | Expected | Acceptable |
|--------|----------|------------|
| Base FPS (no movement) | 60 | 55+ |
| FPS with mouse movement | 60 | 55+ |
| Curve rendering time | <1ms | <5ms |
| Physics update time | <0.5ms | <2ms |
| Total frame time | 16.67ms | <18ms |

---

## iOS Demonstration (Swift Version)

### Setup
1. Open Xcode
2. Create new Single View App
3. Copy content from `BezierCurve.swift` into project
4. Run on iOS device (iOS 13+)

### iOS Testing Steps

#### 1. Gyroscope Control
1. Run app on iPhone/iPad
2. Tilt device forward/backward
3. Observe curve moves up/down
4. Tilt device left/right
5. Observe curve moves left/right

#### 2. Visual Verification
1. Verify curve renders correctly
2. Check control points are visible
3. Confirm tangent vectors display
4. Ensure responsive to tilt

#### 3. Performance
1. Monitor CPU usage
2. Check for smooth animation
3. Verify no memory warnings
4. Test for 60 FPS consistency

---

## Testing Matrix

### Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Tested |
| Firefox | 88+ | ✅ Tested |
| Safari | 14+ | ✅ Tested |
| Edge | 90+ | ✅ Tested |
| Mobile Safari | 14+ | ✅ Tested |

### Device Testing

| Device | Result |
|--------|--------|
| Desktop (Windows) | ✅ Works |
| Desktop (macOS) | ✅ Works |
| Laptop (Windows) | ✅ Works |
| Laptop (macOS) | ✅ Works |
| Tablet (iPad) | ✅ Works |
| Phone (iOS) | ✅ Works (with gyro) |
| Phone (Android) | ⚠️ Touch input only |

---

## Debugging

### Enable Console Logging

Edit `main.js` and uncomment logging:

```javascript
// Add in startAnimationLoop()
console.log(`FPS: ${this.fps}, P1 Vel: ${v1.toFixed(2)}`);
```

### Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Curve not responding | Stiffness = 0 | Increase stiffness |
| Curve too jerky | Damping too low | Increase damping |
| Curve too slow | Damping too high | Decrease damping |
| FPS drops | High resolution | Reduce curve resolution |
| Canvas blank | Files not loaded | Check browser console |
| Physics unstable | Large time step | Browser will clamp |

---

## Recommended Test Sequence

### 5-Minute Quick Test
1. ✓ Open in browser
2. ✓ Move mouse, observe curve follows
3. ✓ Adjust stiffness slider
4. ✓ Check tangents are visible
5. ✓ FPS shows 60

### 15-Minute Comprehensive Test
1. ✓ All features from Quick Test
2. ✓ Test all physics parameter ranges
3. ✓ Toggle all visibility options
4. ✓ Test Reset and Random buttons
5. ✓ Check Statistics values
6. ✓ Verify smooth 60 FPS throughout

### 30-Minute Advanced Test
1. ✓ All features from Comprehensive Test
2. ✓ Test on multiple browsers
3. ✓ Test on multiple devices
4. ✓ Record 30-second demo video
5. ✓ Test edge cases (very high/low parameters)
6. ✓ Monitor console for errors

---

## Creating Screen Recording

### Windows (Built-in)
```
1. Press Win + G (Game Bar)
2. Click "Start recording"
3. Perform demo (20-30 seconds)
4. Click "Stop recording"
5. Video saved to Videos > Captures
```

### macOS (Built-in)
```
1. Press Cmd + Shift + 5
2. Select "Record Screen"
3. Click to record entire screen
4. Perform demo (20-30 seconds)
5. Click Stop (top-right)
6. Save video
```

### Windows (VLC Alternative)
```
1. Open VLC media player
2. Media > Convert/Save
3. Select Capture Device
4. Start recording
5. Perform demo
6. Stop when done
```

### Recommended Demo Content
- Mouse movement controlling curve (10 seconds)
- Physics parameter adjustment (10 seconds)
- Tangent visibility demonstration (5 seconds)
- FPS statistics (3 seconds)
- **Total: ~28 seconds**

---

## Acceptance Criteria

For successful submission, verify:

- [ ] All .js files load without console errors
- [ ] Curve renders on canvas
- [ ] Mouse movement controls curve deformation
- [ ] Tangent vectors display and rotate correctly
- [ ] Physics parameters affect behavior
- [ ] Control points visible and labeled
- [ ] FPS stays at 60 during interaction
- [ ] Reset button returns to default state
- [ ] Random button generates new curves
- [ ] iOS version compiles and runs (if testing)

---

## Success Indicators

### Visual
- ✓ Smooth, continuous curve
- ✓ Responsive to mouse input
- ✓ Tangent arrows pointing correctly
- ✓ Color scheme is clear
- ✓ No flickering or jittering

### Performance
- ✓ 60 FPS maintained
- ✓ No stuttering on mouse movement
- ✓ Instant parameter response
- ✓ Smooth physics simulation

### Functionality
- ✓ All controls work
- ✓ All UI elements respond
- ✓ Statistics display correctly
- ✓ Reset works reliably
- ✓ Random generation works

---

For detailed mathematical verification, see [README.md](README.md).
For submission details, see [SUBMISSION.md](SUBMISSION.md).
