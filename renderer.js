/**
 * Renderer Module
 * Handles all canvas rendering
 */

class BezierRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Rendering options
    this.showTangents = true;
    this.showControlPoints = true;
    this.showControlLines = true;
    this.showVelocityVectors = false;
  }

  resize() {
    this.canvas.width = this.canvas.clientWidth;
    this.canvas.height = this.canvas.clientHeight;
  }

  /**
   * Clear canvas with background
   */
  clear(bgColor = '#ffffff') {
    this.ctx.fillStyle = bgColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Draw the Bézier curve
   */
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

  /**
   * Draw control points
   */
  drawControlPoints(controlPoints, radius = 8) {
    controlPoints.forEach((point, index) => {
      // Point circle
      this.ctx.fillStyle = index === 0 || index === 3 ? '#e74c3c' : '#f39c12';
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

  /**
   * Draw control polygon (lines connecting control points)
   */
  drawControlLines(controlPoints, color = '#95a5a6', lineWidth = 1) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.setLineDash([5, 5]);

    this.ctx.beginPath();
    this.ctx.moveTo(controlPoints[0].x, controlPoints[0].y);

    for (let i = 1; i < controlPoints.length; i++) {
      this.ctx.lineTo(controlPoints[i].x, controlPoints[i].y);
    }

    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  /**
   * Draw tangent vectors along the curve
   */
  drawTangents(tangentData, scale = 30, color = '#2ecc71') {
    tangentData.forEach(({ point, tangent }) => {
      // Normalize and scale tangent
      const mag = Math.sqrt(tangent.x * tangent.x + tangent.y * tangent.y);
      if (mag === 0) return;

      const normTangent = {
        x: (tangent.x / mag) * scale,
        y: (tangent.y / mag) * scale
      };

      // Draw tangent line
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(point.x, point.y);
      this.ctx.lineTo(
        point.x + normTangent.x,
        point.y + normTangent.y
      );
      this.ctx.stroke();

      // Draw tangent point (small circle)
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

  /**
   * Draw velocity vectors for dynamic points
   */
  drawVelocityVectors(p1, p2, v1, v2, scale = 50, color = '#e91e63') {
    const drawVelocity = (pos, vel, label) => {
      if (!vel || (vel.x === 0 && vel.y === 0)) return;

      const mag = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
      const normVel = {
        x: (vel.x / mag) * Math.min(scale, mag * 2),
        y: (vel.y / mag) * Math.min(scale, mag * 2)
      };

      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = 2;
      this.ctx.globalAlpha = 0.7;
      this.ctx.beginPath();
      this.ctx.moveTo(pos.x, pos.y);
      this.ctx.lineTo(pos.x + normVel.x, pos.y + normVel.y);
      this.ctx.stroke();
      this.ctx.globalAlpha = 1;

      // Arrowhead
      const angle = Math.atan2(normVel.y, normVel.x);
      const arrowSize = 6;
      const endX = pos.x + normVel.x;
      const endY = pos.y + normVel.y;

      this.ctx.fillStyle = color;
      this.ctx.globalAlpha = 0.7;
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
      this.ctx.globalAlpha = 1;
    };

    drawVelocity(p1, v1, 'P₁');
    drawVelocity(p2, v2, 'P₂');
  }

  /**
   * Draw grid background (optional)
   */
  drawGrid(spacing = 50, color = '#ecf0f1', lineWidth = 1) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;

    // Vertical lines
    for (let x = 0; x < this.canvas.width; x += spacing) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // Horizontal lines
    for (let y = 0; y < this.canvas.height; y += spacing) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  /**
   * Draw text information
   */
  drawText(text, x, y, font = '14px sans-serif', color = '#2c3e50') {
    this.ctx.fillStyle = color;
    this.ctx.font = font;
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(text, x, y);
  }

  /**
   * Render complete scene
   */
  render(curve, simulator, resolution = 50, tangentResolution = 10) {
    this.clear();
    this.drawGrid(60);

    const controlPoints = curve.getControlPoints();
    const curvePoints = curve.sample(resolution);

    // Draw control lines
    if (this.showControlLines) {
      this.drawControlLines(controlPoints);
    }

    // Draw the curve
    this.drawCurve(curvePoints, '#667eea', 4);

    // Draw tangents
    if (this.showTangents) {
      const tangents = curve.sampleTangents(tangentResolution);
      this.drawTangents(tangents, 30, '#2ecc71');
    }

    // Draw control points
    if (this.showControlPoints) {
      this.drawControlPoints(controlPoints, 8);
    }

    // Draw velocity vectors
    if (this.showVelocityVectors && simulator) {
      const v1 = simulator.p1Controller.getVelocityVector();
      const v2 = simulator.p2Controller.getVelocityVector();
      this.drawVelocityVectors(controlPoints[1], controlPoints[2], v1, v2);
    }
  }
}
