import catalog from './demoCatalog.json'
import { createTrace, parseTrace, serializeTrace } from '../models/trace'

export const DEMO_STORAGE_KEY = 'light-in-midnight-demo-traces'
export const DEMO_MODE_KEY = 'light-in-midnight-demo-mode'

/** Separate example records: dates vary, while each cover stays matched to its catalog work. */
export function createDemoTraces(now = new Date(), random = Math.random) {
  const year = now.getFullYear()
  const start = new Date(year, 0, 1, 12)
  const today = new Date(year, now.getMonth(), now.getDate(), 12)
  const elapsed = Math.max(0, Math.round((today - start) / 86400000))
  const categories = { book: 0, movie: 0, music: 0 }
  const traces = catalog.map(item => {
    const index = categories[item.category]++
    const ago = index < 3 ? Math.min(elapsed, index * 2) : Math.floor(random() * (elapsed + 1))
    const date = new Date(today)
    date.setDate(date.getDate() - ago)
    const input = {
      memory: item.title,
      category: item.category,
      occurredAt: date,
      recordedAt: date,
      cover: item.cover,
      subtitle: item.subtitle,
      source: item.source,
    }
    if (item.category === 'book') {
      const status = index === 6 ? 'paused' : index === 7 ? 'ongoing' : 'finished'
      const began = new Date(date)
      began.setDate(began.getDate() - 3 - Math.floor(random() * 18))
      input.occurredAt = began
      input.span = { status, endedAt: status === 'ongoing' ? null : date }
    }
    const trace = createTrace(input)
    return { ...trace, id: `demo-${trace.id}` }
  })
  // Past-year records exercise year switching; repeat encounters exercise work deduplication.
  for (const category of ['book', 'movie', 'music']) {
    const original = traces.find(trace => trace.category === category)
    const occurredAt = new Date(year - 1, 10, 12, 12)
    const repeated = { ...original, id: `demo-${crypto.randomUUID()}`, occurredAt, recordedAt: occurredAt }
    if (original.span) repeated.span = { ...original.span, endedAt: new Date(year - 1, 11, 2, 12) }
    traces.push(repeated)
  }
  const movie = traces.find(trace => trace.category === 'movie')
  traces.push({ ...movie, id: `demo-${crypto.randomUUID()}` })
  return traces
}

export function demoRequested() {
  if (new URLSearchParams(window.location.search).get('demo') === '1') return true
  try { return sessionStorage.getItem(DEMO_MODE_KEY) === '1' } catch { return false }
}

export function loadDemoTraces() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed.map(parseTrace).filter(Boolean)
    }
  } catch { /* Recover the examples without modifying personal records. */ }
  return createDemoTraces()
}

export function saveDemoTraces(traces) {
  try { localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(traces.map(serializeTrace))) } catch { /* Examples remain usable in memory. */ }
}
