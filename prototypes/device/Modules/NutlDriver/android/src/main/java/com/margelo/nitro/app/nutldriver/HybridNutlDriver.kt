package com.margelo.nitro.app.nutldriver

import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.InputDevice
import android.view.MotionEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inspector.WindowInspector
import android.widget.EditText
import com.margelo.nitro.core.Promise

/** Test-only. Dispatches real MotionEvents to the app's own window, like react-native-harness does. */
class HybridNutlDriver : HybridNutlDriverSpec() {
  private val main = Handler(Looper.getMainLooper())

  override fun tap(x: Double, y: Double): Promise<Unit> = send(listOf(x to y))

  override fun drag(fromX: Double, fromY: Double, toX: Double, toY: Double, steps: Double): Promise<Unit> {
    val count = maxOf(1, steps.toInt())
    return send((0..count).map { step ->
      val part = step.toDouble() / count
      (fromX + (toX - fromX) * part) to (fromY + (toY - fromY) * part)
    })
  }

  override fun insertText(text: String) {
    connection().commitText(text, 1)
  }

  override fun deleteBackward() {
    connection().deleteSurroundingText(1, 0)
  }

  private fun send(points: List<Pair<Double, Double>>): Promise<Unit> {
    val promise = Promise<Unit>()
    val root = focusedRoot()
    val density = root.resources.displayMetrics.density
    val downAt = SystemClock.uptimeMillis()
    fun dispatch(action: Int, point: Pair<Double, Double>) {
      val event = MotionEvent.obtain(
        downAt, SystemClock.uptimeMillis(), action, (point.first * density).toFloat(), (point.second * density).toFloat(), 0)
      event.source = InputDevice.SOURCE_TOUCHSCREEN
      root.dispatchTouchEvent(event)
      event.recycle()
    }
    dispatch(MotionEvent.ACTION_DOWN, points.first())
    points.drop(1).forEachIndexed { index, point ->
      main.postDelayed({ dispatch(MotionEvent.ACTION_MOVE, point) }, (index + 1) * 16L)
    }
    main.postDelayed({
      dispatch(MotionEvent.ACTION_UP, points.last())
      main.postDelayed({ promise.resolve(Unit) }, 20)
    }, (points.size - 1) * 16L + 50)
    return promise
  }

  private fun focusedRoot(): View =
    WindowInspector.getGlobalWindowViews().last { it.hasWindowFocus() }

  private fun connection() =
    (focusedRoot().findFocus() as? EditText)?.onCreateInputConnection(EditorInfo()) ?: error("No focused text input")

  companion object : HybridNutlDriverSpec.Companion {
    override fun constructor() = HybridNutlDriver()
  }
}
