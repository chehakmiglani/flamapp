/**
 * Main Application
 * Integrates Bézier curves, physics, rendering, and input handling
 */

class InteractiveBezierApp {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.renderer = new BezierRenderer(this.canvas);

    // Initialize curve with centered control points
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;

    this.curve = new BezierCurve(
      { x: centerX - 200, y: centerY },      // P₀ (left endpoint)
      { x: centerX - 100, y: centerY - 100 }, // P₁ (left control point)
      { x: centerX + 100, y: centerY - 100 }, // P₂ (right control point)
      { x: centerX + 200, y: centerY }        // P₃ (right endpoint)
    );

    this.simulator = new CurvePhysicsSimulator(this.curve);

    // Input tracking
    this.mousePos = { x: this.canvas.width / 2, y: this.canvas.height / 2 };
    this.targetP1 = { x: centerX - 100, y: centerY - 100 };
    this.targetP2 = { x: centerX + 100, y: centerY - 100 };

    // Animation
    this.running = true;
    this.frameCount = 0;
    this.lastFrameTime = Date.now();
    this.fps = 60;

    // Configuration
    this.config = {
      resolution: 50,
      tangentResolution: 10,
      tangentScale: 30,
      stiffness: 0.15,
      damping: 0.85
    };

    this.setupEventListeners();
    this.updateControlsFromUI();
    this.startAnimationLoop();
  }

  setupEventListeners() {
    // Mouse movement
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseenter', () => this.onMouseEnter());
    this.canvas.addEventListener('mouseleave', () => this.onMouseLeave());
    this.canvas.addEventListener('click', () => this.randomizeCurve());

    // Physics controls
    document.getElementById('stiffness').addEventListener('input', (e) => {
      this.config.stiffness = parseFloat(e.target.value);
      document.getElementById('stiffnessValue').textContent = e.target.value;
      this.simulator.setPhysics(this.config.stiffness, this.config.damping);
    });

    document.getElementById('damping').addEventListener('input', (e) => {
      this.config.damping = parseFloat(e.target.value);
      document.getElementById('dampingValue').textContent = e.target.value;
      this.simulator.setPhysics(this.config.stiffness, this.config.damping);
    });

    document.getElementById('resolution').addEventListener('input', (e) => {
      this.config.resolution = parseInt(e.target.value);
      document.getElementById('resolutionValue').textContent = e.target.value;
    });

    document.getElementById('tangentScale').addEventListener('input', (e) => {
      this.config.tangentScale = parseInt(e.target.value);
      document.getElementById('tangentScaleValue').textContent = e.target.value;
      this.renderer.tangentScale = this.config.tangentScale;
    });

    // Visibility toggles
    document.getElementById('showTangents').addEventListener('change', (e) => {
      this.renderer.showTangents = e.target.checked;
    });

    document.getElementById('showControlPoints').addEventListener('change', (e) => {
      this.renderer.showControlPoints = e.target.checked;
    });

    document.getElementById('showControlLines').addEventListener('change', (e) => {
      this.renderer.showControlLines = e.target.checked;
    });

    document.getElementById('showVelocity').addEventListener('change', (e) => {
      this.renderer.showVelocityVectors = e.target.checked;
    });
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    this.mousePos = { x, y };

    // Map mouse position to control points
    // Mouse influences both P₁ and P₂ based on vertical position
    const canvasWidth = this.canvas.width;
    const canvasHeight = this.canvas.height;
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    // P₁ reacts to horizontal offset from center and vertical position
    this.targetP1 = {
      x: centerX - 100 + (x - centerX) * 0.3,
      y: centerY - 100 + (y - centerY) * 0.5
    };

    // P₂ reacts with opposite horizontal offset
    this.targetP2 = {
      x: centerX + 100 + (x - centerX) * 0.3,
      y: centerY - 100 + (y - centerY) * 0.5
    };

    this.updateMouseDisplay();
  }

  onMouseEnter() {
    // Already handled by mousemove
  }

  onMouseLeave() {
    // Reset targets to center when mouse leaves
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;

    this.targetP1 = { x: centerX - 100, y: centerY - 100 };
    this.targetP2 = { x: centerX + 100, y: centerY - 100 };
  }

  updateMouseDisplay() {
    const x = Math.round(this.mousePos.x);
    const y = Math.round(this.mousePos.y);
    document.getElementById('mousePos').textContent = `${x}, ${y}`;
  }

  updateControlsFromUI() {
    this.renderer.showTangents = document.getElementById('showTangents').checked;
    this.renderer.showControlPoints = document.getElementById('showControlPoints').checked;
    this.renderer.showControlLines = document.getElementById('showControlLines').checked;
    this.renderer.showVelocityVectors = document.getElementById('showVelocity').checked;
  }

  /**
   * Animation loop - runs at ~60 FPS
   */
  startAnimationLoop() {
    const loop = () => {
      const now = Date.now();
      const deltaTime = (now - this.lastFrameTime) / 1000; // Convert to seconds
      this.lastFrameTime = now;

      // Clamp delta time to prevent physics instability
      const dt = Math.min(deltaTime, 0.033);

      // Update physics
      this.simulator.update(this.targetP1, this.targetP2, dt);

      // Render
      this.renderer.render(
        this.curve,
        this.simulator,
        this.config.resolution,
        10
      );

      // Update statistics
      this.updateStats(dt);

      if (this.running) {
        requestAnimationFrame(loop);
      }
    };

    loop();
  }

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

  randomizeCurve() {
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;

    const randomPoint = (centerX, centerY, maxDist = 150) => ({
      x: centerX + (Math.random() - 0.5) * maxDist,
      y: centerY + (Math.random() - 0.5) * maxDist
    });

    this.curve.setControlPoints(
      { x: centerX - 200, y: centerY },
      randomPoint(centerX - 100, centerY - 100),
      randomPoint(centerX + 100, centerY - 100),
      { x: centerX + 200, y: centerY }
    );

    this.simulator.reset();
  }

  reset() {
    this.simulator.reset();
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    this.targetP1 = { x: centerX - 100, y: centerY - 100 };
    this.targetP2 = { x: centerX + 100, y: centerY - 100 };
  }
}

// Global functions for HTML buttons
function resetCurve() {
  if (window.app) {
    window.app.reset();
  }
}

function randomizeCurve() {
  if (window.app) {
    window.app.randomizeCurve();
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new InteractiveBezierApp();
});
