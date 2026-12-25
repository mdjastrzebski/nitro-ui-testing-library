// Adapted from React Native Testing Library's and DOM Testing Library's
// `waitFor`.
import { act, getIsReactActEnvironment, setReactActEnvironment } from './act'
import { addToCleanupQueue, removeFromCleanupQueue } from './cleanup'
import { copyStackTrace, ErrorWithStack } from './helpers/errors'
import { advanceFakeTimers, fakeTimersAreEnabled, flushMicroTasks } from './helpers/timers'

const DEFAULT_TIMEOUT = 1000
const DEFAULT_INTERVAL = 50

export type WaitForOptions = {
  /** How long to keep retrying, in milliseconds. Defaults to 1000. */
  timeout?: number
  /** How often to retry, in milliseconds. Defaults to 50. */
  interval?: number
  /** Transforms the error thrown on timeout. */
  onTimeout?: (error: Error) => Error
}

type InternalOptions = WaitForOptions & { stackTraceError: Error }

/**
 * Retries `expectation` until it stops throwing, or until `timeout`. Resolves
 * with its result. Works with real timers and with Jest, Vitest or Bun fake
 * timers: with fake timers, it advances them by `interval` between attempts.
 */
export function waitFor<T>(
  expectation: () => T | Promise<T>,
  options?: WaitForOptions,
): Promise<T> {
  // A useful stack trace has to be captured before anything async happens.
  const stackTraceError = new ErrorWithStack('STACK_TRACE_ERROR', waitFor)
  return waitForWithStack(expectation, { ...options, stackTraceError })
}

/** `waitFor` with a caller-supplied stack trace, for `findBy*` queries. */
export async function waitForWithStack<T>(
  expectation: () => T | Promise<T>,
  options: InternalOptions,
): Promise<T> {
  // Updates that happen while waiting come from timers or promises, not from
  // the test, so React shouldn't warn about them missing `act()`.
  const previousActEnvironment = getIsReactActEnvironment()
  setReactActEnvironment(false)
  try {
    const result = await waitForInternal(expectation, options)
    // Let updates triggered by the last attempt settle before `act` returns.
    await flushMicroTasks()
    return result
  } finally {
    setReactActEnvironment(previousActEnvironment)
  }
}

function waitForInternal<T>(
  expectation: () => T | Promise<T>,
  {
    timeout = DEFAULT_TIMEOUT,
    interval = DEFAULT_INTERVAL,
    onTimeout,
    stackTraceError,
  }: InternalOptions,
): Promise<T> {
  if (typeof expectation !== 'function') {
    throw new TypeError('Received `expectation` arg must be a function')
  }

  return new Promise<T>((resolve, reject) => {
    let lastError: unknown
    let finished = false
    let pending = false
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    let intervalId: ReturnType<typeof setInterval> | undefined

    const onCleanup = () => finish({ error: new Error('waitFor was aborted by cleanup') })
    addToCleanupQueue(onCleanup)

    const usingFakeTimers = fakeTimersAreEnabled()
    if (usingFakeTimers) {
      void runWithFakeTimers()
    } else {
      timeoutId = setTimeout(handleTimeout, timeout)
      intervalId = setInterval(checkWithRealTimers, interval)
      check()
    }

    async function runWithFakeTimers() {
      check()
      let remaining = timeout
      while (!finished) {
        if (!fakeTimersAreEnabled()) {
          return fail(
            'Changed from fake timers to real timers while using waitFor. Await all ' +
              'pending work before switching timers.',
          )
        }

        if (remaining <= 0) return handleTimeout()
        remaining -= interval

        // Advance by one interval rather than to the next timer, so recursive
        // timers in app code can't keep this loop from reaching the timeout.
        await act(() => advanceFakeTimers(interval))
        check()
        await flushMicroTasks()
      }
    }

    function checkWithRealTimers() {
      if (fakeTimersAreEnabled()) {
        return fail(
          'Changed from real timers to fake timers while using waitFor. Await all ' +
            'pending work before switching timers.',
        )
      }

      check()
    }

    function check() {
      if (pending || finished) return
      try {
        const result = expectation()
        if (isPromise(result)) {
          pending = true
          result.then(
            (value) => {
              pending = false
              finish({ result: value })
            },
            (error: unknown) => {
              pending = false
              lastError = error
            },
          )
        } else {
          finish({ result })
        }
      } catch (error) {
        // Try again on the next interval; report this error on timeout.
        lastError = error
      }
    }

    function fail(message: string) {
      const error = new Error(message)
      copyStackTrace(error, stackTraceError)
      finish({ error })
    }

    function handleTimeout() {
      const error =
        lastError instanceof Error
          ? lastError
          : // oxlint-disable-next-line typescript/no-base-to-string -- the best that's left of a thrown value that isn't an error
            new Error(lastError == null ? 'Timed out in waitFor.' : String(lastError))
      copyStackTrace(error, stackTraceError)

      let rejection: unknown = error
      if (onTimeout) {
        try {
          rejection = onTimeout(error)
        } catch (onTimeoutError) {
          rejection = onTimeoutError
        }
      }

      finish({ error: rejection })
    }

    function finish(outcome: { result: T } | { error: unknown }) {
      if (finished) return
      finished = true
      removeFromCleanupQueue(onCleanup)
      if (timeoutId != null) clearTimeout(timeoutId)
      if (intervalId != null) clearInterval(intervalId)

      // oxlint-disable-next-line typescript/prefer-promise-reject-errors -- `onTimeout` can throw anything, and it's passed on as is
      if ('error' in outcome) reject(outcome.error)
      else resolve(outcome.result)
    }
  })
}

function isPromise<T>(value: T | Promise<T>): value is Promise<T> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- reads `then` directly, since `in` misses a proxy's get trap
  return typeof (value as { then?: unknown } | null)?.then === 'function'
}
