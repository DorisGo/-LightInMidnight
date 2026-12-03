import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allowedCover, createCoverHandler } from '../api/cover.js'

const coverUrl = 'https://neodb.social/m/book/2021/09/cover.jpg'
const request = (value = coverUrl, method = 'GET') => ({ method, url: `/api/cover?url=${encodeURIComponent(value)}` })
const response = () => ({ headers: {}, setHeader(key, value) { this.headers[key] = value }, end(body) { this.body = body } })

test('cover endpoint only accepts NeoDB HTTPS image paths', () => {
  assert.equal(allowedCover(coverUrl), true)
  for (const value of ['http://neodb.social/m/a.jpg', 'https://evil.test/a.jpg', 'https://neodb.social.evil.test/m/a.jpg', 'https://neodb.social/api/a.jpg', 'https://neodb.social/m/a.svg', 'https://user:secret@neodb.social/m/a.jpg', 'https://neodb.social/m/a.jpg?x=1', 'file:///etc/passwd']) assert.equal(allowedCover(value), false, value)
})

test('returns image bytes with bounded caching and disallows upstream redirects', async () => {
  const res = response()
  const handler = createCoverHandler(async (url, options) => {
    assert.equal(url, coverUrl)
    assert.equal(options.redirect, 'error')
    return new Response(new Uint8Array([1, 2, 3]), { headers: { 'Content-Type': 'image/jpeg' } })
  })
  await handler(request(), res)
  assert.equal(res.statusCode, 200)
  assert.deepEqual([...res.body], [1, 2, 3])
  assert.equal(res.headers['Content-Type'], 'image/jpeg')
  assert.match(res.headers['Cache-Control'], /max-age=86400/)
})

test('invalid requests never reach upstream', async () => {
  const handler = createCoverHandler(() => { throw new Error('Must not fetch') })
  for (const req of [request('https://evil.test/a.jpg'), { method: 'GET', url: '/api/cover?url=a&url=b' }]) {
    const res = response()
    await handler(req, res)
    assert.equal(res.statusCode, 400)
  }
  const res = response()
  await handler(request(coverUrl, 'POST'), res)
  assert.equal(res.statusCode, 405)
})

test('rejects HTML, oversized headers, oversized streamed bodies, and failed fetches', async () => {
  for (const upstream of [
    () => new Response('not an image', { headers: { 'Content-Type': 'text/html' } }),
    () => new Response('bytes', { headers: { 'Content-Type': 'image/png', 'Content-Length': '9000000' } }),
    () => new Response(new Uint8Array(6 * 1024 * 1024 + 1), { headers: { 'Content-Type': 'image/png' } }),
    () => { throw new Error('Network error') },
  ]) {
    const res = response()
    await createCoverHandler(upstream)(request(), res)
    assert.equal(res.statusCode, 502)
    assert.equal(res.headers['Cache-Control'], undefined)
  }
})
