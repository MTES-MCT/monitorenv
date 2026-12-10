const MAX_CACHE_SIZE = 1000
const cache = new Map<string, string>()

const BLOCK_BOUNDARY_REGEXP = /<\/(p|li|ul|ol)>|<br\s*\/?>/gi

export function richTextToPlainText(value: string | undefined): string | undefined {
  if (!value || !/[<&]/.test(value)) {
    return value
  }

  const cachedValue = cache.get(value)
  if (cachedValue !== undefined) {
    return cachedValue
  }

  const { body } = new window.DOMParser().parseFromString(value.replace(BLOCK_BOUNDARY_REGEXP, ' '), 'text/html')
  const plainText = (body.textContent ?? '').replace(/\s+/g, ' ').trim()

  if (cache.size >= MAX_CACHE_SIZE) {
    cache.clear()
  }
  cache.set(value, plainText)

  return plainText
}
