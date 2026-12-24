import { Driver } from 'app-nutldriver'

import { settle } from './settle'

function centerOf(element: any) {
  const { x, y, width, height } = element.refValue.getFrameInWindow()
  if (width === 0 || height === 0) throw new Error(`The "${element.type}" element has no size, so it can't be touched.`)
  return { x: x + width / 2, y: y + height / 2 }
}

async function tap(element: any) {
  const { x, y } = centerOf(element)
  await Driver.tap(x, y)
  await settle()
}

async function type(element: any, text: string) {
  const input = element.refValue
  if (!input.isFocused) {
    await tap(element)
    // A tap focuses the input natively. Fall back to the API if it didn't.
    if (!input.isFocused) console.warn('tap did not focus the input; using focus()')
    if (!input.isFocused && !input.focus()) return
  }
  for (const key of text.split(/(\{Backspace\}|\{Enter\})/).flatMap((p) => (p.startsWith('{') ? [p] : Array.from(p)))) {
    if (key === '{Backspace}') Driver.deleteBackward()
    else Driver.insertText(key === '{Enter}' ? '\n' : key)
    await settle()
  }
}

/** Drags by a distance in points, like a finger. */
async function drag(element: any, by: { x: number; y: number }, steps = 20) {
  const { x, y } = centerOf(element)
  await Driver.drag(x, y, x + by.x, y + by.y, steps)
  await settle()
}

export const userEvent = { tap, type, drag }
