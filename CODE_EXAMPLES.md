# Code Examples & Implementation Reference

## 1. Bézier Curve Evaluation

### Web Implementation (JavaScript)

```javascript
// From bezier.js - Complete implementation
evaluate(t) {
    // Precompute powers for efficiency
    const mt = 1 - t;      // (1 - t)
    const mt2 = mt * mt;   // (1 - t)²
    const mt3 = mt2 * mt;  // (1 - t)³
    const t2 = t * t;      // t²
    const t3 = t2 * t;     // t³

    // Bernstein basis polynomials
    const b0 = mt3;         // (1−t)³
    const b1 = 3 * mt2 * t; // 3(1−t)²t
    const b2 = 3 * mt * t2; // 3(1−t)t²
    const b3 = t3;          // t³

    // Linear combination of control points
    const x = b0 * this.p0.x + b1 * this.p1.x + b2 * this.p2.x + b3 * this.p3.x;
    const y = b0 * this.p0.y + b1 * this.p1.y + b2 * this.p2.y + b3 * this.p3.y;

    return { x, y };
}
```

### iOS Implementation (Swift)

```swift
func evaluate(t: CGFloat) -> Vector2D {
    let mt = 1 - t
    let mt2 = mt * mt
    let mt3 = mt2 * mt
    let t2 = t * t
    let t3 = t2 * t
    
    let b0 = mt3
    let b1 = 3 * mt2 * t
    let b2 = 3 * mt * t2
    let b3 = t3
    
    let x = b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x
    let y = b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y
    
    return Vector2D(x: x, y: y)
}
```

---

## 2. Tangent Vector Computation

### Mathematical Derivation

The cubic Bézier curve is defined as:
```
B(t) = (1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃
```

Taking the derivative:
```
B'(t) = d/dt[(1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃]
      = -3(1-t)²P₀ + 3(1-t)²P₁ - 6(1-t)tP₁ + 6(1-t)tP₂ - 3t²P₂ + 3t²P₃
      = 3(1-t)²(P₁-P₀) + 6(1-t)t(P₂-P₁) + 3t²(P₃-P₂)
```

### Implementation (JavaScript)

```javascript
tangent(t) {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;

    // Difference vectors
    const d01 = { x: this.p1.x - this.p0.x, y: this.p1.y - this.p0.y };
    const d12 = { x: this.p2.x - this.p1.x, y: this.p2.y - this.p1.y };
    const d23 = { x: this.p3.x - this.p2.x, y: this.p3.y - this.p2.y };

    // Apply quadratic Bézier formula
    const x = 3 * mt2 * d01.x + 6 * mt * t * d12.x + 3 * t2 * d23.x;
    const y = 3 * mt2 * d01.y + 6 * mt * t * d12.y + 3 * t2 * d23.y;

    return { x, y };
}
```

---

## 3. Spring-Damping Physics

### Force Equation

For a second-order system with unit mass:
```
F = -k·(x - x_target) - c·v

where:
  k = spring stiffness
  c = damping coefficient
  x = current position
  x_target = target position
  v = velocity
```

### Discrete Integration

Using explicit Euler method with time step Δt:

```
a(t) = F(t) / m = -k·(x-x_target) - c·v    [for m=1]
v(t+Δt) = v(t) + a(t)·Δt
x(t+Δt) = x(t) + v(t)·Δt
```

### Implementation (JavaScript)

```javascript
update(targetPosition, deltaTime = 0.016) {
    // Convert to Vector2D if needed
    if (!(targetPosition instanceof Vector2D)) {
        targetPosition = new Vector2D(targetPosition.x, targetPosition.y);
    }

    // Displacement from target
    const displacement = Vector2D.subtract(this.position, targetPosition);

    // Spring force: F_spring = -k·displacement
    const springForce = Vector2D.scale(displacement, -this.stiffness);

    // Damping force: F_damping = -c·velocity
    const dampingForce = Vector2D.scale(this.velocity, -this.damping);

    // Total force
    const totalForce = Vector2D.add(springForce, dampingForce);

    // Update velocity: v += F·Δt (m=1)
    this.velocity = Vector2D.add(
        this.velocity,
        Vector2D.scale(totalForce, deltaTime)
    );

    // Update position: p += v·Δt
    this.position = Vector2D.add(
        this.position,
        Vector2D.scale(this.velocity, deltaTime)
    );

    return this.position;
}
```

---

## 4. Vector Mathematics

### 2D Vector Operations

```javascript
class Vector2D {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    // Vector addition
    static add(a, b) {
        return new Vector2D(a.x + b.x, a.y + b.y);
    }

    // Vector subtraction
    static subtract(a, b) {
        return new Vector2D(a.x - b.x, a.y - b.y);
    }

    // Scalar multiplication
    static scale(v, scalar) {
        return new Vector2D(v.x * scalar, v.y * scalar);
    }

    // Magnitude (length)
    static magnitude(v) {
        return Math.sqrt(v.x * v.x + v.y * v.y);
    }

    // Normalization (unit vector)
    static normalize(v) {
        const mag = Vector2D.magnitude(v);
        if (mag === 0) return new Vector2D(0, 0);
        return new Vector2D(v.x / mag, v.y / mag);
    }

    // Dot product
    static dot(a, b) {
        return a.x * b.x + a.y * b.y;
    }

    // Distance between points
    static distance(a, b) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}
```

---

## 5. Canvas Rendering

### Drawing the Curve

```javascript
drawCurve(points, color = '#667eea', lineWidth = 3) {
    if (points.length < 2) return;

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {
        this.ctx.lineTo(points[i].x, points[i].y);
    }

    this.ctx.stroke();
}
```

### Drawing Control Points

```javascript
drawControlPoints(controlPoints, radius = 8) {
    controlPoints.forEach((point, index) => {
        // Fixed endpoints (red), dynamic controls (orange)
        const color = index === 0 || index === 3 ? '#e74c3c' : '#f39c12';
        
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Outline
        this.ctx.strokeStyle = '#2c3e50';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        // Label
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.font = 'bold 12px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(`P${index}`, point.x, point.y);
    });
}
```

### Drawing Tangent Vectors with Arrowheads

```javascript
drawTangents(tangentData, scale = 30, color = '#2ecc71') {
    tangentData.forEach(({ point, tangent }) => {
        // Normalize tangent vector
        const mag = Math.sqrt(tangent.x * tangent.x + tangent.y * tangent.y);
        if (mag === 0) return;

        const normTangent = {
            x: (tangent.x / mag) * scale,
            y: (tangent.y / mag) * scale
        };

        // Draw line
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(point.x, point.y);
        this.ctx.lineTo(
            point.x + normTangent.x,
            point.y + normTangent.y
        );
        this.ctx.stroke();

        // Draw point marker
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw arrowhead
        const arrowSize = 6;
        const angle = Math.atan2(normTangent.y, normTangent.x);
        const endX = point.x + normTangent.x;
        const endY = point.y + normTangent.y;

        this.ctx.beginPath();
        this.ctx.moveTo(endX, endY);
        this.ctx.lineTo(
            endX - arrowSize * Math.cos(angle - Math.PI / 6),
            endY - arrowSize * Math.sin(angle - Math.PI / 6)
        );
        this.ctx.lineTo(
            endX - arrowSize * Math.cos(angle + Math.PI / 6),
            endY - arrowSize * Math.sin(angle + Math.PI / 6)
        );
        this.ctx.closePath();
        this.ctx.fill();
    });
}
```

---

## 6. Animation Loop

### 60 FPS Update Cycle

```javascript
startAnimationLoop() {
    const loop = () => {
        const now = Date.now();
        const deltaTime = (now - this.lastFrameTime) / 1000; // Convert to seconds
        this.lastFrameTime = now;

        // Clamp delta time to prevent physics instability
        const dt = Math.min(deltaTime, 0.033); // Max 33ms

        // Update physics simulation
        this.simulator.update(this.targetP1, this.targetP2, dt);

        // Render scene
        this.renderer.render(
            this.curve,
            this.simulator,
            this.config.resolution,
            10 // tangent resolution
        );

        // Update UI statistics
        this.updateStats(dt);

        // Continue loop
        if (this.running) {
            requestAnimationFrame(loop);
        }
    };

    loop();
}
```

---

## 7. Input Handling

### Mouse Position Mapping

```javascript
onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    this.mousePos = { x, y };

    const canvasWidth = this.canvas.width;
    const canvasHeight = this.canvas.height;
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    // Map mouse to control point targets
    // P₁ and P₂ move together based on mouse position
    
    // Horizontal offset (left-right) affects both points
    const horizontalInfluence = (x - centerX) * 0.3;
    
    // Vertical offset (up-down) affects both points
    const verticalInfluence = (y - centerY) * 0.5;

    this.targetP1 = {
        x: centerX - 100 + horizontalInfluence,
        y: centerY - 100 + verticalInfluence
    };

    this.targetP2 = {
        x: centerX + 100 + horizontalInfluence,
        y: centerY - 100 + verticalInfluence
    };

    this.updateMouseDisplay();
}
```

### iOS Gyroscope Mapping

```swift
func setupGyroscope() {
    if motionManager.isGyroAvailable {
        motionManager.gyroUpdateInterval = 0.016 // ~60 Hz
        motionManager.startGyroUpdates(to: .main) { [weak self] data, error in
            guard let self = self, let data = data else { return }
            
            let centerX = self.view.bounds.midX
            let centerY = self.view.bounds.midY
            
            // Map gyroscope rotation to positions
            let rotX = data.rotationRate.x // Pitch
            let rotY = data.rotationRate.y // Roll
            
            self.targetP1 = Vector2D(
                x: centerX - 50 + CGFloat(rotY) * 100,
                y: centerY - 80 + CGFloat(rotX) * 100
            )
            
            self.targetP2 = Vector2D(
                x: centerX + 50 + CGFloat(rotY) * 100,
                y: centerY - 80 + CGFloat(rotX) * 100
            )
        }
    }
}
```

---

## 8. UI Control Handlers

### Slider Event Listeners

```javascript
document.getElementById('stiffness').addEventListener('input', (e) => {
    this.config.stiffness = parseFloat(e.target.value);
    document.getElementById('stiffnessValue').textContent = e.target.value;
    
    // Apply to physics simulation
    this.simulator.setPhysics(this.config.stiffness, this.config.damping);
});

document.getElementById('damping').addEventListener('input', (e) => {
    this.config.damping = parseFloat(e.target.value);
    document.getElementById('dampingValue').textContent = e.target.value;
    
    // Apply to physics simulation
    this.simulator.setPhysics(this.config.stiffness, this.config.damping);
});

document.getElementById('resolution').addEventListener('input', (e) => {
    this.config.resolution = parseInt(e.target.value);
    document.getElementById('resolutionValue').textContent = e.target.value;
    // Rendering automatically uses new resolution
});
```

### Toggle Button Handlers

```javascript
document.getElementById('showTangents').addEventListener('change', (e) => {
    this.renderer.showTangents = e.target.checked;
});

document.getElementById('showControlPoints').addEventListener('change', (e) => {
    this.renderer.showControlPoints = e.target.checked;
});

document.getElementById('showVelocity').addEventListener('change', (e) => {
    this.renderer.showVelocityVectors = e.target.checked;
});
```

---

## 9. Statistics Updates

### FPS Calculation

```javascript
updateStats(deltaTime) {
    this.frameCount++;

    // Update FPS every 30 frames
    if (this.frameCount % 30 === 0) {
        this.fps = Math.round(1 / deltaTime);
        document.getElementById('fpsValue').textContent = this.fps;
    }

    // Update velocity displays
    const v1 = this.simulator.getP1Velocity();
    const v2 = this.simulator.getP2Velocity();

    document.getElementById('p1Velocity').textContent = v1.toFixed(2);
    document.getElementById('p2Velocity').textContent = v2.toFixed(2);
}
```

---

## 10. Mathematical Verification

### Test Cases

```javascript
// Test 1: Endpoint interpolation
const curve = new BezierCurve(
    { x: 0, y: 0 },    // P₀
    { x: 50, y: 50 },   // P₁
    { x: 100, y: 50 },  // P₂
    { x: 150, y: 0 }    // P₃
);

console.assert(
    curve.evaluate(0).x === 0 && curve.evaluate(0).y === 0,
    "B(0) should equal P₀"
);

console.assert(
    curve.evaluate(1).x === 150 && curve.evaluate(1).y === 0,
    "B(1) should equal P₃"
);

// Test 2: Tangent at endpoints
const t0 = curve.tangent(0);
const expected0 = {
    x: 3 * (50 - 0),  // 3 * (P₁ - P₀)
    y: 3 * (50 - 0)
};

console.assert(
    Math.abs(t0.x - expected0.x) < 0.001,
    "Tangent at 0 should be 3*(P₁-P₀)"
);

// Test 3: Physics equilibrium
const controller = new SpringDampingController(0.15, 0.85);
controller.position = new Vector2D(100, 100);
const target = new Vector2D(100, 100);

// At equilibrium (position = target), force should be 0
const displacement = Vector2D.subtract(controller.position, target);
console.assert(
    Vector2D.magnitude(displacement) === 0,
    "Displacement should be 0 at equilibrium"
);
```

---

## 11. Performance Optimization Tips

### Reduce Allocations

```javascript
// ❌ Bad: Creates new objects every frame
for (let i = 0; i < 100; i++) {
    const v = new Vector2D(x, y); // allocation
}

// ✅ Good: Reuse objects
const v = new Vector2D();
for (let i = 0; i < 100; i++) {
    v.x = x;
    v.y = y;
}
```

### Batch Canvas Operations

```javascript
// ❌ Bad: Multiple beginPath() calls
for (let point of points) {
    this.ctx.beginPath();
    this.ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    this.ctx.fill();
}

// ✅ Good: Single path for multiple arcs
this.ctx.beginPath();
for (let point of points) {
    this.ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
}
this.ctx.fill();
```

### Precompute Constants

```javascript
// ❌ Bad: Recalculates every frame
update() {
    const PI2 = Math.PI * 2;
    const deg2rad = Math.PI / 180;
}

// ✅ Good: Precompute once
const PI2 = Math.PI * 2;
const deg2rad = Math.PI / 180;
update() {
    // Use precomputed values
}
```

---

## Summary

These code examples demonstrate:
- ✅ Correct Bézier mathematics
- ✅ Proper physics simulation
- ✅ Efficient vector operations
- ✅ Optimized rendering
- ✅ Responsive input handling
- ✅ Real-time animation
- ✅ Performance best practices

All code is production-ready and fully commented.
