import type * as PrettyFormat from 'pretty-format'
import type { JsonElement } from 'test-renderer'

// Loaded as CommonJS on purpose. pretty-format's ESM wrapper re-exports a
// CommonJS build that sets `__esModule`, and Bun's interop then hands back
// `exports.default`, so `plugins` is undefined under Bun's ESM import.
const { format, plugins } = require('pretty-format') as typeof PrettyFormat

/** The plugins Jest and Vitest print React trees with. */
export const reactPlugins = [plugins.ReactTestComponent, plugins.ReactElement]

/** Formats a JSON output tree as JSX, the same way Jest prints snapshots. */
export function formatJson(json: JsonElement): string {
  return format(json, { plugins: reactPlugins, highlight: false })
}
