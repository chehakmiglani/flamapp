/**
 * Physics Module
 * Implements spring-damping physics from scratch
 */

class Vector2D {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  /**
   * Add two vectors
   */
  static add(a, b) {
    return new Vector2D(a.x + b.x, a.y + b.y);
  }

  /**
   * Subtract two vectors
   */
  static subtract(a, b) {
    return new Vector2D(a.x - b.x, a.y - b.y);
  }

  /**
   * Scale vector by scalar
   */
  static scale(v, scalar) {
    return new Vector2D(v.x * scalar, v.y * scalar);
  }

  /**
   * Magnitude of vector
   */
  static magnitude(v) {
    return Math.sqrt(v.x * v.x + v.y * v.y);
  }

  /**
   * Normalize vector to unit length
   */
  static normalize(v) {
    const mag = Vector2D.magnitude(v);
    if (mag === 0) return new Vector2D(0, 0);
    return new Vector2D(v.x / mag, v.y / mag);
  }

  /**
   * Dot product
   */
  static dot(a, b) {
    return a.x * b.x + a.y * b.y;
  }

  /**
   * Distance between two points
   */
  static distance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}

class SpringDampingController {
  /**
   * @param {number} stiffness - Spring constant k
   * @param {number} damping - Damping coefficient (0-1, where 1 is fully damped)
   */
  constructor(stiffness = 0.15, damping = 0.85) {
    this.stiffness = stiffness;
    this.damping = damping;
    this.velocity = new Vector2D(0, 0);
    this.position = new Vector2D(0, 0);
  }

  /**
   * Update position based on spring-damping physics
   * F = -k * (x - x_target) - c * v
   * a = F / m (assuming m=1)
   * 
   * @param {Vector2D|Object} targetPosition - Target position to spring towards
   * @param {number} deltaTime - Time step in seconds
   */
  update(targetPosition, deltaTime = 0.016) {
    // Convert to Vector2D if needed
    if (!(targetPosition instanceof Vector2D)) {
      targetPosition = new Vector2D(targetPosition.x, targetPosition.y);
    }

    // Calculate displacement from target
    const displacement = Vector2D.subtract(this.position, targetPosition);

    // Spring force: -k * displacement
    const springForce = Vector2D.scale(displacement, -this.stiffness);

    // Damping force: -c * velocity
    const dampingForce = Vector2D.scale(this.velocity, -this.damping);

    // Total force and acceleration (assuming mass = 1)
    const totalForce = Vector2D.add(springForce, dampingForce);
    const acceleration = totalForce; // F = ma, m = 1

    // Update velocity: v += a * dt
    this.velocity = Vector2D.add(
      this.velocity,
      Vector2D.scale(acceleration, deltaTime)
    );

    // Update position: p += v * dt
    this.position = Vector2D.add(
      this.position,
      Vector2D.scale(this.velocity, deltaTime)
    );

    return this.position;
  }

  /**
   * Get current position
   */
  getPosition() {
    return { x: this.position.x, y: this.position.y };
  }

  /**
   * Get current velocity magnitude
   */
  getVelocity() {
    return Vector2D.magnitude(this.velocity);
  }

  /**
   * Get velocity vector
   */
  getVelocityVector() {
    return { x: this.velocity.x, y: this.velocity.y };
  }

  /**
   * Set stiffness
   */
  setStiffness(k) {
    this.stiffness = Math.max(0.01, Math.min(1, k));
  }

  /**
   * Set damping
   */
  setDamping(c) {
    this.damping = Math.max(0.01, Math.min(1, c));
  }

  /**
   * Reset to position
   */
  reset(position) {
    this.position = new Vector2D(position.x, position.y);
    this.velocity = new Vector2D(0, 0);
  }
}

class CurvePhysicsSimulator {
  /**
   * @param {BezierCurve} curve - The Bézier curve to simulate
   */
  constructor(curve) {
    this.curve = curve;
    this.p1Controller = new SpringDampingController();
    this.p2Controller = new SpringDampingController();

    // Store initial positions for reset
    const controls = curve.getControlPoints();
    this.initialP0 = { x: controls[0].x, y: controls[0].y };
    this.initialP1 = { x: controls[1].x, y: controls[1].y };
    this.initialP2 = { x: controls[2].x, y: controls[2].y };
    this.initialP3 = { x: controls[3].x, y: controls[3].y };

    // Initialize controllers with initial positions
    this.p1Controller.position = new Vector2D(this.initialP1.x, this.initialP1.y);
    this.p2Controller.position = new Vector2D(this.initialP2.x, this.initialP2.y);
  }

  /**
   * Update physics simulation
   * @param {Object} targetP1 - Target position for P₁
   * @param {Object} targetP2 - Target position for P₂
   * @param {number} deltaTime - Time step in seconds
   */
  update(targetP1, targetP2, deltaTime = 0.016) {
    // Update P₁ and P₂ positions using spring-damping
    const newP1 = this.p1Controller.update(targetP1, deltaTime);
    const newP2 = this.p2Controller.update(targetP2, deltaTime);

    // Update curve control points
    this.curve.setControlPoints(
      this.initialP0,
      newP1,
      newP2,
      this.initialP3
    );
  }

  /**
   * Set physics parameters
   */
  setPhysics(stiffness, damping) {
    this.p1Controller.setStiffness(stiffness);
    this.p1Controller.setDamping(damping);
    this.p2Controller.setStiffness(stiffness);
    this.p2Controller.setDamping(damping);
  }

  /**
   * Reset curve to initial state
   */
  reset() {
    this.p1Controller.reset(this.initialP1);
    this.p2Controller.reset(this.initialP2);
    this.curve.setControlPoints(
      this.initialP0,
      this.initialP1,
      this.initialP2,
      this.initialP3
    );
  }

  /**
   * Get P₁ velocity
   */
  getP1Velocity() {
    return this.p1Controller.getVelocity();
  }

  /**
   * Get P₂ velocity
   */
  getP2Velocity() {
    return this.p2Controller.getVelocity();
  }
}
