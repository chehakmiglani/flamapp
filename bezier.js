/**
 * Bézier Curve Module
 * Implements cubic Bézier curve mathematics from scratch
 */

class BezierCurve {
  constructor(p0, p1, p2, p3) {
    this.p0 = p0;
    this.p1 = p1;
    this.p2 = p2;
    this.p3 = p3;
  }

  /**
   * Evaluate cubic Bézier curve at parameter t
   * B(t) = (1−t)³P₀ + 3(1−t)²tP₁ + 3(1−t)t²P₂ + t³P₃
   * 
   * @param {number} t - Parameter from 0 to 1
   * @returns {Object} Point {x, y} on the curve
   */
  evaluate(t) {
    const mt = 1 - t;      // (1 - t)
    const mt2 = mt * mt;   // (1 - t)²
    const mt3 = mt2 * mt;  // (1 - t)³
    const t2 = t * t;      // t²
    const t3 = t2 * t;     // t³

    // Bernstein basis polynomials
    const b0 = mt3;                    // (1−t)³
    const b1 = 3 * mt2 * t;            // 3(1−t)²t
    const b2 = 3 * mt * t2;            // 3(1−t)t²
    const b3 = t3;                     // t³

    // Compute point
    const x = b0 * this.p0.x + b1 * this.p1.x + b2 * this.p2.x + b3 * this.p3.x;
    const y = b0 * this.p0.y + b1 * this.p1.y + b2 * this.p2.y + b3 * this.p3.y;

    return { x, y };
  }

  /**
   * Compute tangent (derivative) at parameter t
   * B'(t) = 3(1−t)²(P₁−P₀) + 6(1−t)t(P₂−P₁) + 3t²(P₃−P₂)
   * 
   * @param {number} t - Parameter from 0 to 1
   * @returns {Object} Tangent vector {x, y}
   */
  tangent(t) {
    const mt = 1 - t;      // (1 - t)
    const mt2 = mt * mt;   // (1 - t)²
    const t2 = t * t;      // t²

    // Difference vectors
    const d01 = { x: this.p1.x - this.p0.x, y: this.p1.y - this.p0.y };
    const d12 = { x: this.p2.x - this.p1.x, y: this.p2.y - this.p1.y };
    const d23 = { x: this.p3.x - this.p2.x, y: this.p3.y - this.p2.y };

    // Compute derivative using quadratic Bézier formula
    // B'(t) = 3(1−t)²(P₁−P₀) + 6(1−t)t(P₂−P₁) + 3t²(P₃−P₂)
    const x = 3 * mt2 * d01.x + 6 * mt * t * d12.x + 3 * t2 * d23.x;
    const y = 3 * mt2 * d01.y + 6 * mt * t * d12.y + 3 * t2 * d23.y;

    return { x, y };
  }

  /**
   * Sample the curve at regular intervals
   * @param {number} resolution - Number of points to sample
   * @returns {Array} Array of points along the curve
   */
  sample(resolution = 50) {
    const points = [];
    for (let i = 0; i <= resolution; i++) {
      const t = i / resolution;
      points.push(this.evaluate(t));
    }
    return points;
  }

  /**
   * Sample tangents at regular intervals
   * @param {number} resolution - Number of tangents to sample
   * @returns {Array} Array of {point, tangent} objects
   */
  sampleTangents(resolution = 10) {
    const tangents = [];
    for (let i = 0; i <= resolution; i++) {
      const t = i / resolution;
      const point = this.evaluate(t);
      const tangent = this.tangent(t);
      tangents.push({ point, tangent });
    }
    return tangents;
  }

  /**
   * Get all control points
   * @returns {Array} Array of control points [P₀, P₁, P₂, P₃]
   */
  getControlPoints() {
    return [this.p0, this.p1, this.p2, this.p3];
  }

  /**
   * Update control points
   * @param {Object} p0 
   * @param {Object} p1 
   * @param {Object} p2 
   * @param {Object} p3 
   */
  setControlPoints(p0, p1, p2, p3) {
    this.p0 = p0;
    this.p1 = p1;
    this.p2 = p2;
    this.p3 = p3;
  }

  /**
   * Calculate arc length approximation using sampling
   * @param {number} resolution - Number of samples
   * @returns {number} Approximate arc length
   */
  arcLength(resolution = 100) {
    let length = 0;
    let prevPoint = this.evaluate(0);

    for (let i = 1; i <= resolution; i++) {
      const t = i / resolution;
      const point = this.evaluate(t);
      const dx = point.x - prevPoint.x;
      const dy = point.y - prevPoint.y;
      length += Math.sqrt(dx * dx + dy * dy);
      prevPoint = point;
    }

    return length;
  }
}
