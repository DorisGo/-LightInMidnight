import { translate, uiLocale, getLanguage } from './i18n.js'
import { SPAN_STATUS_LABELS } from '../models/trace'

/**
 * @typedef {import('../models/trace').Trace} Trace
 * @typedef {'week' | 'month' | 'year' | 'calendar'} TimelineMode
 */

/**
 * @typedef {Object} TimelineGroupData
 * @property {string} key
 * @property {string} label
 * @property {Trace[]} traces
 */

const WEEKDAY_LABELS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/**
 * @param {Trace[]} traces
 * @returns {Trace[]}
 */
export function sortTracesByEncounter(traces) {
  return [...traces].sort((a, b) => b.occurredAt - a.occurredAt)
}

/**
 * @param {Date} date
 */
function startOfDay(date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

/**
 * @param {Date} date
 */
function startOfWeek(date) {
  const next = startOfDay(date)
  const day = next.getDay()
  const diff = day === 0 ? -6 : 1 - day
  next.setDate(next.getDate() + diff)
  return next
}

/**
 * @param {Date} date
 */
function endOfWeek(date) {
  const next = startOfWeek(date)
  next.setDate(next.getDate() + 6)
  return next
}

/**
 * @param {Trace} trace
 * @param {Date} reference
 */
function isInMonth(trace, reference) {
  const date = trace.occurredAt
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth()
  )
}

/**
 * @param {Trace} trace
 * @param {Date} reference
 */
function isInWeek(trace, reference) {
  const date = startOfDay(trace.occurredAt)
  const weekStart = startOfWeek(reference)
  const weekEnd = endOfWeek(reference)
  return date >= weekStart && date <= weekEnd
}

/**
 * @param {Trace} trace
 * @param {Date} reference
 */
function isInYear(trace, reference) {
  return trace.occurredAt.getFullYear() === reference.getFullYear()
}

/**
 * @param {TimelineMode} mode
 * @param {Date} [referenceDate]
 */
export function getPeriodTitle(mode, referenceDate = new Date()) {
  if (mode === 'year') {
    return String(referenceDate.getFullYear())
  }

  if (mode === 'month' || mode === 'calendar') {
    return referenceDate.toLocaleDateString(uiLocale(), {
      month: 'long',
      year: 'numeric',
    })
  }

  const weekStart = startOfWeek(referenceDate)
  const weekEnd = endOfWeek(referenceDate)

  if (getLanguage() === 'zh') return `${weekStart.toLocaleDateString(uiLocale(), { month: 'long', day: 'numeric' })} – ${weekEnd.toLocaleDateString(uiLocale(), { month: 'long', day: 'numeric' })}`

  if (weekStart.getMonth() === weekEnd.getMonth()) {
    return `${weekStart.toLocaleDateString(uiLocale(), { month: 'long' })} ${weekStart.getDate()} – ${weekEnd.getDate()}, ${weekStart.getFullYear()}`
  }

  return `${weekStart.toLocaleDateString(uiLocale(), { month: 'short', day: 'numeric' })} – ${weekEnd.toLocaleDateString(uiLocale(), { month: 'short', day: 'numeric', year: 'numeric' })}`
}

/**
 * @param {Trace[]} traces
 * @param {TimelineMode} mode
 * @param {Date} [referenceDate]
 * @returns {TimelineGroupData[]}
 */
export function groupTraces(traces, mode, referenceDate = new Date()) {
  const sorted = sortTracesByEncounter(traces)

  if (mode === 'month' || mode === 'calendar') {
    const inPeriod = sorted.filter((trace) => isInMonth(trace, referenceDate))
    const byDay = new Map()

    for (const trace of inPeriod) {
      const key = trace.occurredAt.toDateString()
      if (!byDay.has(key)) byDay.set(key, [])
      byDay.get(key).push(trace)
    }

    return [...byDay.entries()]
      .sort(([a], [b]) => new Date(b) - new Date(a))
      .map(([key, groupTraces]) => ({
        key,
        label: new Date(key).toLocaleDateString(uiLocale(), {
          month: 'long',
          day: 'numeric',
        }),
        traces: groupTraces,
      }))
  }

  if (mode === 'week') {
    const weekStart = startOfWeek(referenceDate)

    return WEEKDAY_LABELS.map((label, index) => {
      const day = new Date(weekStart)
      day.setDate(weekStart.getDate() + index)

      const dayTraces = sorted.filter((trace) => {
        if (!isInWeek(trace, referenceDate)) return false
        return startOfDay(trace.occurredAt).getTime() === day.getTime()
      })

      return {
        key: day.toDateString(),
        label: day.toLocaleDateString(uiLocale(), { weekday: 'long' }),
        traces: dayTraces,
      }
    })
  }

  const inYear = sorted.filter((trace) => isInYear(trace, referenceDate))

  return MONTH_LABELS.map((label, monthIndex) => ({
    key: `${referenceDate.getFullYear()}-${monthIndex}`,
    label: new Date(referenceDate.getFullYear(), monthIndex, 1).toLocaleDateString(uiLocale(), { month: 'long' }),
    traces: inYear.filter((trace) => trace.occurredAt.getMonth() === monthIndex),
  }))
}

/**
 * @param {Date} date
 */
export function formatEncounterDate(date) {
  return date.toLocaleDateString(uiLocale(), {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Step the timeline one period back (-1) or forward (+1).
 * @param {TimelineMode} mode
 * @param {Date} referenceDate
 * @param {-1 | 1} direction
 */
export function shiftPeriod(mode, referenceDate, direction) {
  const next = new Date(referenceDate)
  if (mode === 'week') {
    next.setDate(next.getDate() + 7 * direction)
  } else if (mode === 'year') {
    next.setFullYear(next.getFullYear() + direction, 0, 1)
  } else {
    next.setMonth(next.getMonth() + direction, 1)
  }
  return next
}

/**
 * "September 3, 2026" for a moment; "Sep 3 – Sep 20 · Finished" for a span.
 * @param {Trace} trace
 */
export function formatTraceDates(trace) {
  if (!trace.span) return formatEncounterDate(trace.occurredAt)

  const short = (/** @type {Date} */ date) =>
    date.toLocaleDateString(uiLocale(), { month: 'short', day: 'numeric' })
  const { status, endedAt } = trace.span
  const range = endedAt ? `${short(trace.occurredAt)} – ${short(endedAt)}` : translate("开始于 {0}", [short(trace.occurredAt)])

  return `${range} · ${translate(SPAN_STATUS_LABELS[status])}`
}

/**
 * @typedef {Object} AlbumEntry
 * @property {Trace} trace
 * @property {'began'|'finished'|'paused'|null} milestone  where a lasting trace stood that day
 */

/**
 * @typedef {Object} AlbumDay
 * @property {Date} date
 * @property {AlbumEntry[]} entries
 */

/**
 * One week as an album, newest day first. Only days that hold something appear.
 * A lasting trace shows up on the day it began and the day it ended.
 * @param {Trace[]} traces
 * @param {Date} referenceDate
 * @returns {AlbumDay[]}
 */
export function buildWeekAlbum(traces, referenceDate) {
  const weekStart = startOfWeek(referenceDate)
  const days = []

  for (let i = 6; i >= 0; i--) {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + i)
    const key = date.toDateString()

    /** @type {AlbumEntry[]} */
    const entries = []
    for (const trace of sortTracesByEncounter(traces)) {
      const began = trace.occurredAt.toDateString() === key
      const ended = trace.span?.endedAt?.toDateString() === key

      if (!trace.span) {
        if (began) entries.push({ trace, milestone: null })
      } else if (ended) {
        entries.push({ trace, milestone: trace.span.status === 'paused' ? 'paused' : 'finished' })
      } else if (began) {
        entries.push({ trace, milestone: 'began' })
      }
    }

    if (entries.length > 0) days.push({ date, entries })
  }

  return days
}
