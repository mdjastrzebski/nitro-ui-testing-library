// Gives nitro-ui-harness the globals the runner-agnostic tests use, and adds
// NUTL's matchers. The harness has no `expect.extend`, so this patches its class.
import * as harness from 'nitro-ui-harness'

import { matchers } from '../matchers'
import { format } from 'pretty-format'
import { cleanup } from './render'

const { Assertion, afterEach, describe, expect, fn, it, spyOn, test, beforeAll, beforeEach, afterAll } = harness
Object.assign(globalThis, {
  afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, test,
  jest: { fn, spyOn },
})

for (const [name, matcher] of Object.entries(matchers)) {
  Object.defineProperty(Assertion.prototype, name, {
    value(this: any, ...args: unknown[]) {
      return this.check(name, (received: unknown, context: { isNot: boolean }) =>
        (matcher as any).call(
          {
            isNot: context.isNot,
            equals: (a: unknown, b: unknown) => {
              try {
                expect(a).toEqual(b)
                return true
              } catch {
                return false
              }
            },
            utils: { printExpected: format, printReceived: format },
          },
          received,
          ...args,
        ),
      )
    },
  })
}

// React's async `act()` schedules its flush with a MessageChannel, which Hermes lacks.
const globals = globalThis as any
globals.MessageChannel ??= class {
  port1: { onmessage: (() => void) | null } = { onmessage: null }
  port2 = { postMessage: () => void setTimeout(() => this.port1.onmessage?.(), 0) }
}

afterEach(cleanup)
