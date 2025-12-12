import UIKit
import CoreMotion

/**
 Interactive Bézier Curve with Gyroscope Control (iOS)
 
 This is a reference implementation for iOS using Swift + CoreMotion + CADisplayLink.
 It demonstrates the same mathematics as the web version.
 */

// MARK: - Vector2D

struct Vector2D {
    var x: CGFloat = 0
    var y: CGFloat = 0
    
    static func + (lhs: Vector2D, rhs: Vector2D) -> Vector2D {
        return Vector2D(x: lhs.x + rhs.x, y: lhs.y + rhs.y)
    }
    
    static func - (lhs: Vector2D, rhs: Vector2D) -> Vector2D {
        return Vector2D(x: lhs.x - rhs.x, y: lhs.y - rhs.y)
    }
    
    static func * (vector: Vector2D, scalar: CGFloat) -> Vector2D {
        return Vector2D(x: vector.x * scalar, y: vector.y * scalar)
    }
    
    func magnitude() -> CGFloat {
        return sqrt(x * x + y * y)
    }
    
    func normalized() -> Vector2D {
        let mag = magnitude()
        guard mag > 0 else { return Vector2D() }
        return Vector2D(x: x / mag, y: y / mag)
    }
    
    func dot(_ other: Vector2D) -> CGFloat {
        return x * other.x + y * other.y
    }
}

// MARK: - Bézier Curve

class BezierCurve {
    var p0: Vector2D
    var p1: Vector2D
    var p2: Vector2D
    var p3: Vector2D
    
    init(p0: Vector2D, p1: Vector2D, p2: Vector2D, p3: Vector2D) {
        self.p0 = p0
        self.p1 = p1
        self.p2 = p2
        self.p3 = p3
    }
    
    /**
     Evaluate cubic Bézier curve at parameter t
     B(t) = (1−t)³P₀ + 3(1−t)²tP₁ + 3(1−t)t²P₂ + t³P₃
     */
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
    
    /**
     Compute tangent vector (derivative) at parameter t
     B'(t) = 3(1−t)²(P₁−P₀) + 6(1−t)t(P₂−P₁) + 3t²(P₃−P₂)
     */
    func tangent(t: CGFloat) -> Vector2D {
        let mt = 1 - t
        let mt2 = mt * mt
        let t2 = t * t
        
        let d01 = p1 - p0
        let d12 = p2 - p1
        let d23 = p3 - p2
        
        let x = 3 * mt2 * d01.x + 6 * mt * t * d12.x + 3 * t2 * d23.x
        let y = 3 * mt2 * d01.y + 6 * mt * t * d12.y + 3 * t2 * d23.y
        
        return Vector2D(x: x, y: y)
    }
    
    /**
     Sample curve at regular intervals
     */
    func sample(resolution: Int = 50) -> [Vector2D] {
        var points = [Vector2D]()
        for i in 0...resolution {
            let t = CGFloat(i) / CGFloat(resolution)
            points.append(evaluate(t: t))
        }
        return points
    }
    
    /**
     Sample tangents at regular intervals
     */
    func sampleTangents(resolution: Int = 10) -> [(point: Vector2D, tangent: Vector2D)] {
        var tangents = [(point: Vector2D, tangent: Vector2D)]()
        for i in 0...resolution {
            let t = CGFloat(i) / CGFloat(resolution)
            let point = evaluate(t: t)
            let tangent = self.tangent(t: t)
            tangents.append((point, tangent))
        }
        return tangents
    }
}

// MARK: - Spring-Damping Physics

class SpringDampingController {
    var stiffness: CGFloat
    var damping: CGFloat
    var position: Vector2D
    var velocity: Vector2D
    
    init(stiffness: CGFloat = 0.15, damping: CGFloat = 0.85) {
        self.stiffness = stiffness
        self.damping = damping
        self.position = Vector2D()
        self.velocity = Vector2D()
    }
    
    /**
     Update position based on spring-damping physics
     F = -k * (x - x_target) - c * v
     a = F (assuming mass = 1)
     */
    func update(target: Vector2D, deltaTime: CGFloat) -> Vector2D {
        let displacement = position - target
        let springForce = displacement * (-stiffness)
        let dampingForce = velocity * (-damping)
        let totalForce = springForce + dampingForce
        
        velocity = velocity + totalForce * deltaTime
        position = position + velocity * deltaTime
        
        return position
    }
    
    func reset(to position: Vector2D) {
        self.position = position
        self.velocity = Vector2D()
    }
    
    func getVelocityMagnitude() -> CGFloat {
        return velocity.magnitude()
    }
}

class CurvePhysicsSimulator {
    let curve: BezierCurve
    let p1Controller: SpringDampingController
    let p2Controller: SpringDampingController
    
    let initialP0: Vector2D
    let initialP1: Vector2D
    let initialP2: Vector2D
    let initialP3: Vector2D
    
    init(curve: BezierCurve) {
        self.curve = curve
        self.initialP0 = curve.p0
        self.initialP1 = curve.p1
        self.initialP2 = curve.p2
        self.initialP3 = curve.p3
        
        self.p1Controller = SpringDampingController()
        self.p2Controller = SpringDampingController()
        
        p1Controller.position = initialP1
        p2Controller.position = initialP2
    }
    
    func update(targetP1: Vector2D, targetP2: Vector2D, deltaTime: CGFloat) {
        let newP1 = p1Controller.update(target: targetP1, deltaTime: deltaTime)
        let newP2 = p2Controller.update(target: targetP2, deltaTime: deltaTime)
        
        curve.p0 = initialP0
        curve.p1 = newP1
        curve.p2 = newP2
        curve.p3 = initialP3
    }
    
    func reset() {
        p1Controller.reset(to: initialP1)
        p2Controller.reset(to: initialP2)
        curve.p0 = initialP0
        curve.p1 = initialP1
        curve.p2 = initialP2
        curve.p3 = initialP3
    }
}

// MARK: - Rendering View

class BezierCurveView: UIView {
    var curve: BezierCurve?
    var simulator: CurvePhysicsSimulator?
    
    var showTangents = true
    var showControlPoints = true
    var showControlLines = true
    
    var curveResolution = 50
    var tangentResolution = 10
    var tangentScale: CGFloat = 30
    
    override func draw(_ rect: CGRect) {
        guard let curve = curve else { return }
        
        let context = UIGraphicsGetCurrentContext()!
        
        // Clear background
        UIColor.white.setFill()
        context.fill(rect)
        
        // Get control points
        let controlPoints = [curve.p0, curve.p1, curve.p2, curve.p3]
        
        // Draw control lines
        if showControlLines {
            drawControlLines(controlPoints, context: context)
        }
        
        // Draw curve
        drawCurve(curve.sample(resolution: curveResolution), context: context)
        
        // Draw tangents
        if showTangents {
            let tangents = curve.sampleTangents(resolution: tangentResolution)
            drawTangents(tangents, scale: tangentScale, context: context)
        }
        
        // Draw control points
        if showControlPoints {
            drawControlPoints(controlPoints, context: context)
        }
    }
    
    private func drawCurve(_ points: [Vector2D], context: CGContext) {
        UIColor(red: 0.4, green: 0.5, blue: 0.93, alpha: 1).setStroke()
        context.setLineWidth(4)
        context.setLineCap(.round)
        context.setLineJoin(.round)
        
        if let firstPoint = points.first {
            context.move(to: CGPoint(x: firstPoint.x, y: firstPoint.y))
            for point in points.dropFirst() {
                context.addLine(to: CGPoint(x: point.x, y: point.y))
            }
            context.strokePath()
        }
    }
    
    private func drawControlPoints(_ points: [Vector2D], context: CGContext) {
        let radius: CGFloat = 8
        
        for (index, point) in points.enumerated() {
            let isEndpoint = (index == 0 || index == 3)
            let color = isEndpoint ? UIColor(red: 0.93, green: 0.3, blue: 0.24, alpha: 1)
                                   : UIColor(red: 0.95, green: 0.61, blue: 0.07, alpha: 1)
            
            color.setFill()
            context.fillEllipse(in: CGRect(x: point.x - radius, y: point.y - radius,
                                           width: radius * 2, height: radius * 2))
            
            UIColor(red: 0.17, green: 0.24, blue: 0.31, alpha: 1).setStroke()
            context.setLineWidth(2)
            context.strokeEllipse(in: CGRect(x: point.x - radius, y: point.y - radius,
                                            width: radius * 2, height: radius * 2))
        }
    }
    
    private func drawControlLines(_ points: [Vector2D], context: CGContext) {
        UIColor(red: 0.58, green: 0.65, blue: 0.65, alpha: 1).setStroke()
        context.setLineWidth(1)
        context.setLineDash(phase: 0, lengths: [5, 5])
        
        context.move(to: CGPoint(x: points[0].x, y: points[0].y))
        for point in points.dropFirst() {
            context.addLine(to: CGPoint(x: point.x, y: point.y))
        }
        context.strokePath()
        
        context.setLineDash(phase: 0, lengths: [])
    }
    
    private func drawTangents(_ tangents: [(point: Vector2D, tangent: Vector2D)],
                             scale: CGFloat, context: CGContext) {
        UIColor(red: 0.18, green: 0.8, blue: 0.44, alpha: 1).setStroke()
        UIColor(red: 0.18, green: 0.8, blue: 0.44, alpha: 1).setFill()
        context.setLineWidth(2)
        
        for (point, tangent) in tangents {
            let mag = tangent.magnitude()
            guard mag > 0 else { continue }
            
            let normalized = tangent.normalized()
            let scaledTangent = normalized * scale
            
            let endPoint = point + scaledTangent
            
            context.move(to: CGPoint(x: point.x, y: point.y))
            context.addLine(to: CGPoint(x: endPoint.x, y: endPoint.y))
            context.strokePath()
            
            // Small circle at point
            context.fillEllipse(in: CGRect(x: point.x - 3, y: point.y - 3, width: 6, height: 6))
        }
    }
}

// MARK: - View Controller

class BezierViewController: UIViewController {
    var bezierView: BezierCurveView!
    var simulator: CurvePhysicsSimulator!
    var displayLink: CADisplayLink?
    var motionManager = CMMotionManager()
    
    var targetP1: Vector2D!
    var targetP2: Vector2D!
    
    var stiffnessSlider: UISlider!
    var dampingSlider: UISlider!
    
    override func viewDidLoad() {
        super.viewDidLoad()
        
        view.backgroundColor = UIColor(red: 0.12, green: 0.24, blue: 0.45, alpha: 1)
        
        // Setup Bézier view
        bezierView = BezierCurveView(frame: view.bounds)
        view.addSubview(bezierView)
        
        let centerX = view.bounds.midX
        let centerY = view.bounds.midY
        
        let curve = BezierCurve(
            p0: Vector2D(x: centerX - 100, y: centerY),
            p1: Vector2D(x: centerX - 50, y: centerY - 80),
            p2: Vector2D(x: centerX + 50, y: centerY - 80),
            p3: Vector2D(x: centerX + 100, y: centerY)
        )
        
        simulator = CurvePhysicsSimulator(curve: curve)
        bezierView.curve = curve
        bezierView.simulator = simulator
        
        targetP1 = curve.p1
        targetP2 = curve.p2
        
        // Setup gyroscope
        setupGyroscope()
        
        // Setup display link for animation
        displayLink = CADisplayLink(target: self,
                                   selector: #selector(update))
        displayLink?.preferredFramesPerSecond = 60
        displayLink?.add(to: .main, forMode: .common)
    }
    
    func setupGyroscope() {
        if motionManager.isGyroAvailable {
            motionManager.gyroUpdateInterval = 0.016 // ~60 Hz
            motionManager.startGyroUpdates(to: .main) { [weak self] data, error in
                guard let self = self, let data = data else { return }
                
                let centerX = self.view.bounds.midX
                let centerY = self.view.bounds.midY
                
                // Map gyroscope rotationRate to control point positions
                let rotX = data.rotationRate.x
                let rotY = data.rotationRate.y
                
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
    
    @objc func update() {
        let deltaTime: CGFloat = 1.0 / 60.0
        simulator.update(targetP1: targetP1, targetP2: targetP2, deltaTime: deltaTime)
        bezierView.setNeedsDisplay()
    }
    
    deinit {
        displayLink?.invalidate()
        motionManager.stopGyroUpdates()
    }
}

// MARK: - App Delegate

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = BezierViewController()
        window?.makeKeyAndVisible()
        return true
    }
}
