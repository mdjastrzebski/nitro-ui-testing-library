internal import Foundation
internal import NitroModules
internal import ObjectiveC
internal import UIKit

/// Test-only. Builds touches with private UIKit API, like react-native-harness, KIF and EarlGrey do.
final class HybridNutlDriver: HybridNutlDriverSpec {
  // Observes the keyboard before the first touch can show it.
  private let transitions = KeyboardTransitions.shared

  func tap(x: Double, y: Double) throws -> any Promise<Void> {
    return try send(points: [CGPoint(x: x, y: y)])
  }

  func drag(fromX: Double, fromY: Double, toX: Double, toY: Double, steps: Double) throws -> any Promise<Void> {
    let count = max(1, Int(steps))
    let points = (0...count).map { step -> CGPoint in
      let part = Double(step) / Double(count)
      return CGPoint(x: fromX + (toX - fromX) * part, y: fromY + (toY - fromY) * part)
    }
    return try send(points: points)
  }

  func insertText(text: String) throws {
    let input = try focusedInput()
    guard shouldChange(input, deleting: false, replacement: text) else { return }
    input.insertText(text)
  }

  func deleteBackward() throws {
    let input = try focusedInput()
    guard shouldChange(input, deleting: true, replacement: "") else { return }
    input.deleteBackward()
  }

  /// The keyboard asks the delegate before each edit, but `insertText` and `deleteBackward` don't.
  private func shouldChange(_ input: any UIKeyInput, deleting: Bool, replacement: String) -> Bool {
    guard let editor = input as? any UITextInput, let selection = editor.selectedTextRange else { return true }
    let start = editor.offset(from: editor.beginningOfDocument, to: selection.start)
    var range = NSRange(location: start, length: editor.offset(from: selection.start, to: selection.end))
    if deleting, range.length == 0 {
      guard start > 0, let previous = editor.position(from: selection.start, offset: -1) else { return true }
      let location = editor.offset(from: editor.beginningOfDocument, to: previous)
      range = NSRange(location: location, length: start - location)
    }
    if let field = input as? UITextField {
      return field.delegate?.textField?(field, shouldChangeCharactersIn: range, replacementString: replacement) ?? true
    }
    if let view = input as? UITextView {
      return view.delegate?.textView?(view, shouldChangeTextIn: range, replacementText: replacement) ?? true
    }
    return true
  }

  private func send(points: [CGPoint]) throws -> any Promise<Void> {
    let promise: any Promise<Void> = .pending()
    let window = try keyWindow()
    let touch = try SyntheticTouch(window: window, at: points[0])
    touch.send(.began, at: points[0])
    var delay = 0.0
    for point in points.dropFirst() {
      delay += 1.0 / 60
      DispatchQueue.main.asyncAfter(deadline: .now() + delay) { touch.send(.moved, at: point) }
    }
    DispatchQueue.main.asyncAfter(deadline: .now() + delay + 0.05) {
      touch.send(.ended, at: points[points.count - 1])
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.02) {
        KeyboardTransitions.shared.whenFinished { promise.resolve(result: ()) }
      }
    }
    return promise
  }

  private func keyWindow() throws -> UIWindow {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    guard let window = scenes.flatMap(\.windows).first(where: \.isKeyWindow) else { throw RuntimeError("No key window") }
    return window
  }

  private func focusedInput() throws -> any UIKeyInput {
    func find(_ view: UIView) -> UIView? {
      if view.isFirstResponder { return view }
      for child in view.subviews { if let found = find(child) { return found } }
      return nil
    }
    guard let input = find(try keyWindow()) as? any UIKeyInput else { throw RuntimeError("No focused text input") }
    return input
  }
}

/// Tracks the keyboard's show and hide animations, so a touch can wait for the one it starts.
private final class KeyboardTransitions {
  static let shared = KeyboardTransitions()
  private var isMoving = false

  private init() {
    let center = NotificationCenter.default
    for name in [UIResponder.keyboardWillShowNotification, UIResponder.keyboardWillHideNotification] {
      center.addObserver(forName: name, object: nil, queue: nil) { [weak self] _ in self?.isMoving = true }
    }
    for name in [UIResponder.keyboardDidShowNotification, UIResponder.keyboardDidHideNotification] {
      center.addObserver(forName: name, object: nil, queue: nil) { [weak self] _ in self?.isMoving = false }
    }
  }

  func whenFinished(timeout: TimeInterval = 2, _ done: @escaping () -> Void) {
    if !isMoving || timeout <= 0 { return done() }
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.016) { self.whenFinished(timeout: timeout - 0.016, done) }
  }
}

private final class SyntheticTouch {
  private let touch = UITouch()
  private let event: UIEvent

  init(window: UIWindow, at point: CGPoint) throws {
    guard let view = window.hitTest(point, with: nil) else { throw RuntimeError("No view at \(point)") }
    guard let event = UIApplication.shared.perform(NSSelectorFromString("_touchesEvent"))?.takeUnretainedValue() as? UIEvent else {
      throw RuntimeError("UIKit has no _touchesEvent")
    }
    self.event = event
    touch.setValue(window, forKey: "window")
    touch.setValue(view, forKey: "view")
    touch.setValue(1, forKey: "tapCount")
    typealias SetFlag = @convention(c) (AnyObject, Selector, Bool) -> Void
    if let setFirst = method("_setIsFirstTouchForView:", of: touch, as: SetFlag.self) { setFirst.0(touch, setFirst.1, true) }
    if let setIsTap = method("setIsTap:", of: touch, as: SetFlag.self) { setIsTap.0(touch, setIsTap.1, true) }
  }

  func send(_ phase: UITouch.Phase, at point: CGPoint) {
    let time = ProcessInfo.processInfo.systemUptime
    typealias SetLocation = @convention(c) (AnyObject, Selector, CGPoint, Bool) -> Void
    typealias AddTouch = @convention(c) (AnyObject, Selector, AnyObject, Bool) -> Void
    typealias SetTime = @convention(c) (AnyObject, Selector, TimeInterval) -> Void
    touch.setValue(phase.rawValue, forKey: "phase")
    touch.setValue(time, forKey: "timestamp")
    if let set = method("_setLocationInWindow:resetPrevious:", of: touch, as: SetLocation.self) { set.0(touch, set.1, point, phase == .began) }
    event.perform(NSSelectorFromString("_clearTouches"))
    if let add = method("_addTouch:forDelayedDelivery:", of: event, as: AddTouch.self) { add.0(event, add.1, touch, false) }
    if let set = method("_setTimestamp:", of: event, as: SetTime.self) { set.0(event, set.1, time) }
    UIApplication.shared.sendEvent(event)
    if phase == .ended { event.perform(NSSelectorFromString("_clearTouches")) }
  }
}

private func method<T>(_ name: String, of object: NSObject, as type: T.Type) -> (T, Selector)? {
  let selector = NSSelectorFromString(name)
  guard object.responds(to: selector), let implementation = object.method(for: selector) else { return nil }
  return (unsafeBitCast(implementation, to: type), selector)
}
