import type { TextMatch, TextMatchOptions } from '../matches'
import type { TestInstance } from 'test-renderer'

/** The matchers this library adds to `expect`. */
export interface NitroUIMatchers<R> {
  toBeInTheViewTree(): R
  toBeEmptyElement(): R
  toContainElement(element: TestInstance | null): R
  toHaveTextContent(expected: TextMatch, options?: TextMatchOptions): R
  toHaveDisplayValue(expected: TextMatch, options?: TextMatchOptions): R
  toHaveProp(name: string, value?: unknown): R
  toHaveStyle(style: Record<string, unknown>): R
  toHaveLayout(layout: Record<string, unknown>): R
}

// Jest's global `expect` (`@types/jest`).
declare global {
  namespace jest {
    interface Matchers<R> extends NitroUIMatchers<R> {}
  }
}
