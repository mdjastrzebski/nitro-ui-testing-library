import type { RenderResult } from './render'

const NOT_RENDERED = '`render` function has not been called'

let current: RenderResult | null = null

export function setRenderResult(result: RenderResult) {
  current = result
}

/** The result of the latest `render()` call, or `null` before the first one. */
export function getRenderResult(): RenderResult | null {
  return current
}

export function clearRenderResult() {
  current = null
}

/** The result of the latest `render()` call. */
export const screen = new Proxy({} as RenderResult, {
  get(_target, prop) {
    if (current == null) throw new Error(`${NOT_RENDERED}, cannot access screen.${String(prop)}`)
    return Reflect.get(current, prop)
  },
})
