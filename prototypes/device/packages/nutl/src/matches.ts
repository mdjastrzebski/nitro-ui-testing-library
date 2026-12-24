// Adapted from React Native Testing Library's `matches`.

export type NormalizerFn = (text: string) => string

export type TextMatch = string | RegExp

export type TextMatchOptions = {
  /** Match the whole string, case-sensitively. Defaults to `true`. */
  exact?: boolean
  /** Normalizes text before matching. Defaults to trimming and collapsing whitespace. */
  normalizer?: NormalizerFn
}

type NormalizerConfig = {
  trim?: boolean
  collapseWhitespace?: boolean
}

export function getDefaultNormalizer({
  trim = true,
  collapseWhitespace = true,
}: NormalizerConfig = {}): NormalizerFn {
  return (text) => {
    let result = text
    if (trim) result = result.trim()
    if (collapseWhitespace) result = result.replace(/\s+/g, ' ')
    return result
  }
}

export function matches(
  matcher: TextMatch,
  text: string | undefined,
  { exact = true, normalizer = getDefaultNormalizer() }: TextMatchOptions = {},
): boolean {
  if (typeof text !== 'string') return false

  const normalizedText = normalizer(text)
  if (typeof matcher === 'string') {
    const normalizedMatcher = normalizer(matcher)
    return exact
      ? normalizedText === normalizedMatcher
      : normalizedText.toLowerCase().includes(normalizedMatcher.toLowerCase())
  }

  // Reset state for global regexes.
  matcher.lastIndex = 0
  return matcher.test(normalizedText)
}
