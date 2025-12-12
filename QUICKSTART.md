# Quick Start Guide

## Web Version (Recommended)

### Requirements
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No installation needed

### Running
1. Open `index.html` in your web browser
2. Move your mouse over the canvas to control the curve
3. Adjust sliders to change physics behavior

### Features
- ✅ Real-time mouse control
- ✅ Interactive physics parameters
- ✅ Tangent visualization
- ✅ Velocity vector display
- ✅ FPS monitoring
- ✅ 60 FPS performance

---

## iOS Version

### Requirements
- Xcode 12+
- iOS 13+
- An iOS device or simulator with gyroscope

### Setup

1. Create a new Single View App in Xcode
2. Replace the `AppDelegate.swift` and main view controller with content from `BezierCurve.swift`
3. Build and run on a device

### Gyroscope Controls
- Tilt device to control P₁ and P₂
- Pitch (forward/back) = vertical curve displacement
- Roll (left/right) = horizontal curve displacement

### Notes
- Requires physical device for gyroscope (simulator limited)
- Request motion permission on iOS 13+

---

## Project File Structure

```
flam/
├── index.html          # Main HTML page
├── bezier.js           # Bézier curve math
├── physics.js          # Spring-damping physics
├── renderer.js         # Canvas rendering
├── main.js             # Application logic
├── BezierCurve.swift   # iOS implementation
├── README.md           # Full documentation
└── QUICKSTART.md       # This file
```

---

## Control Reference

### Mouse Controls (Web)
| Action | Effect |
|--------|--------|
| Move mouse | Control curve shape |
| Click | Randomize control points |
| Leave canvas | Reset to default |

### Physics Sliders
| Slider | Low Value | High Value |
|--------|-----------|------------|
| Spring Stiffness | Soft, slow response | Stiff, fast response |
| Damping | Bouncy, oscillating | Smooth, settled |
| Resolution | Fewer segments | Smoother curve |
| Tangent Scale | Short vectors | Long vectors |

### Visibility Toggles
- **Show Tangents** - Display green tangent arrows
- **Show Control Points** - Display P₀, P₁, P₂, P₃ circles
- **Show Control Lines** - Display dashed control polygon
- **Show Velocity Vectors** - Display velocity arrows (pink)

---

## Physics Presets

### "Stiff String"
- Stiffness: 0.4
- Damping: 0.3
- Effect: Quick, oscillating response

### "Rope" (Default)
- Stiffness: 0.15
- Damping: 0.85
- Effect: Natural, smooth motion

### "Fluid"
- Stiffness: 0.05
- Damping: 0.95
- Effect: Very smooth, slow response

---

## Troubleshooting

### Web Version

**Canvas not rendering?**
- Check browser console (F12) for errors
- Ensure all .js files are in the same directory as index.html
- Try a different browser

**Performance issues?**
- Reduce curve resolution slider
- Close other browser tabs
- Check GPU acceleration in browser settings

**Physics not responding?**
- Verify mouse is inside the canvas
- Check that spring stiffness > 0
- Ensure damping < 1.0

### iOS Version

**Gyroscope not working?**
- Only works on physical devices
- Grant motion permission when prompted
- Check Settings > Privacy > Motion & Fitness

**Simulator issues?**
- Simulator has limited gyroscope support
- Use Device > Simulate Location to test

---

## Mathematics Summary

### Bézier Curve Formula
```
B(t) = (1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃
```

### Tangent (Derivative)
```
B'(t) = 3(1-t)²(P₁-P₀) + 6(1-t)t(P₂-P₁) + 3t²(P₃-P₂)
```

### Spring-Damping Force
```
F = -k(x - x_target) - c·v
```

---

## Performance Notes

- **Target:** 60 FPS
- **Curve Sampling:** ~50 segments (configurable)
- **Tangent Sampling:** ~10 vectors
- **Time Step:** 16.67 ms per frame
- **Physics Updates:** Every frame

---

## Tips & Tricks

1. **Smooth Curves:** Increase damping to 0.95
2. **Springy Motion:** Decrease damping to 0.3
3. **Longer Tangents:** Increase tangent scale to 80+
4. **Precise Control:** Slow stiffness (0.05) for fine adjustments
5. **Visual Effects:** Toggle different visibility options while running

---

## Next Steps

- Read [README.md](README.md) for detailed documentation
- Explore the source code for learning
- Modify parameters in the UI for experimentation
- Try the iOS version on a physical device

---

For detailed mathematical documentation, see [README.md](README.md).
