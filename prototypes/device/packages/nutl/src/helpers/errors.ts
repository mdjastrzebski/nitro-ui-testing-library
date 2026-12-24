/**
 * An error whose stack trace starts at the caller of `callsite`, so failures
 * point at the test rather than at library internals.
 */
export class ErrorWithStack extends Error {
  constructor(message: string, callsite: Function) {
    super(message)
    Error.captureStackTrace?.(this, callsite)
  }
}

/** Gives `target` the stack of `source`, so async failures point at the caller. */
export function copyStackTrace(target: Error, source: Error) {
  if (source.stack) target.stack = source.stack.replace(source.message, target.message)
}
