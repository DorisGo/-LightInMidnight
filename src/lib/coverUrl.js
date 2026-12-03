/** NeoDB images display cross-origin, but need a same-origin URL for PNG export. */
export function exportableCoverUrl(source) {
  if (!source) return source
  try {
    const url = new URL(source)
    if (url.origin === 'https://neodb.social' && url.pathname.startsWith('/m/')) {
      return `/api/cover?url=${encodeURIComponent(source)}`
    }
  } catch { /* Local image references, relative paths and data URLs stay unchanged. */ }
  return source
}
