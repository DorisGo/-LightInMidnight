const MAX_BYTES = 6 * 1024 * 1024
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])

export function allowedCover(value) {
  try {
    const url = new URL(value)
    return url.origin === 'https://neodb.social' && !url.username && !url.password &&
      url.pathname.startsWith('/m/') && /\.(jpe?g|png|webp|gif|avif)$/i.test(url.pathname) &&
      !url.search && !url.hash
  } catch { return false }
}

/** A bounded, NeoDB-only image endpoint; never an arbitrary URL proxy. */
export function createCoverHandler(fetcher = fetch) {
  return async function cover(req, res) {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET')
      res.statusCode = 405
      return res.end('Method not allowed')
    }
    const params = new URL(req.url, 'http://localhost').searchParams
    const url = params.get('url')
    if (params.getAll('url').length !== 1 || !allowedCover(url)) {
      res.statusCode = 400
      return res.end('Invalid cover URL')
    }
    try {
      const upstream = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(8000), headers: { Accept: 'image/jpeg,image/png,image/webp,image/avif,image/gif' } })
      const type = (upstream.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
      if (!upstream.ok || !IMAGE_TYPES.has(type) || Number(upstream.headers.get('content-length')) > MAX_BYTES || !upstream.body) {
        await upstream.body?.cancel()
        res.statusCode = 502
        return res.end('Cover unavailable')
      }
      const chunks = []
      let size = 0
      const reader = upstream.body.getReader()
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          size += value.byteLength
          if (size > MAX_BYTES) {
            await reader.cancel()
            res.statusCode = 502
            return res.end('Cover too large')
          }
          chunks.push(Buffer.from(value))
        }
      } finally { reader.releaseLock() }
      if (!size) {
        res.statusCode = 502
        return res.end('Cover unavailable')
      }
      res.setHeader('Content-Type', type)
      res.setHeader('Content-Length', size)
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
      res.statusCode = 200
      return res.end(Buffer.concat(chunks, size))
    } catch {
      res.statusCode = 502
      return res.end('Cover unavailable')
    }
  }
}

export default createCoverHandler()
