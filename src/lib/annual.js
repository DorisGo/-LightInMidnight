/** Annual collections count works, rather than individual encounters. */
export const ANNUAL_CATEGORIES = {
  book: { label: '书籍', title: '年度书单', countLabel: '年度已读', unit: '本' },
  movie: { label: '影视', title: '年度片单', countLabel: '年度看过', unit: '部' },
  music: { label: '音乐', title: '年度音乐', countLabel: '年度记录', unit: '件作品' },
}

export function annualDate(trace) {
  if (!ANNUAL_CATEGORIES[trace.category]) return null
  // A span is completed in its end year, even when it began in an earlier year.
  if (trace.span && trace.category !== 'music' && trace.span.status !== 'finished') return null
  const value = trace.category !== 'music' && trace.span?.status === 'finished' ? trace.span.endedAt : trace.occurredAt
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function annualYears(traces, currentYear = new Date().getFullYear()) {
  return [...new Set([currentYear, ...traces.map(annualDate).filter(Boolean).map(date => date.getFullYear())])]
    .sort((a, b) => b - a)
}

function workKey(trace) {
  if (trace.source?.id) return `${trace.category}:${trace.source.provider}:${trace.source.id}`
  const normalize = value => (value ?? '').normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g, '')
  // Manual entries have no catalog ID; author/director distinguishes namesakes.
  return `${trace.category}:${normalize(trace.memory)}:${normalize(trace.subtitle)}`
}

export function annualCollection(traces, year, category) {
  const encounters = traces
    .map(trace => ({ trace, date: annualDate(trace) }))
    .filter(({ trace, date }) => trace.category === category && date?.getFullYear() === Number(year))
    .sort((a, b) => a.date - b.date || a.trace.memory.localeCompare(b.trace.memory))
  const works = new Map()
  for (const { trace, date } of encounters) {
    const key = workKey(trace)
    const existing = works.get(key)
    if (existing) {
      existing.encounters += 1
      if (!existing.trace.cover && trace.cover) existing.trace = trace
    } else {
      works.set(key, { key, trace, date, encounters: 1 })
    }
  }
  return { works: [...works.values()], encounters: encounters.length }
}

const MONTH_ABBREVIATIONS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

export function shortMonth(date) {
  return MONTH_ABBREVIATIONS[new Date(date).getMonth()] ?? ''
}
