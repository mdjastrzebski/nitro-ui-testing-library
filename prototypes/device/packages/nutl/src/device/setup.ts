// Gives nitro-ui-harness the globals the runner-agnostic tests use, and adds
// NUTL's matchers.
import * as harness from 'nitro-ui-harness'

import { matchers } from '../matchers'
import { cleanup } from './render'

const { afterEach, describe, expect, fn, it, spyOn, test, beforeAll, beforeEach, afterAll } = harness
Object.assign(globalThis, {
  afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, test,
  jest: { fn, spyOn },
})

expect.extend(matchers as any)

// React's async `act()` schedules its flush with a MessageChannel, which Hermes lacks.
const globals = globalThis as any
globals.MessageChannel ??= class {
  port1: { onmessage: (() => void) | null } = { onmessage: null }
  port2 = { postMessage: () => void setTimeout(() => this.port1.onmessage?.(), 0) }
}

afterEach(cleanup)
