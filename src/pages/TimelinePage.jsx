import { translate, uiLocale } from '../lib/i18n.js'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTraces } from '../context/TraceContext'
import BottomNavigation from '../components/home/BottomNavigation'
import TracePreview from '../components/home/TracePreview'
import TimelineHeader from '../components/timeline/TimelineHeader'
import TimelineSwitcher from '../components/timeline/TimelineSwitcher'
import TimelineGroup from '../components/timeline/TimelineGroup'
import CalendarMonth from '../components/timeline/CalendarMonth'
import YearStarMap from '../components/timeline/YearStarMap'
import WeekAlbum from '../components/timeline/WeekAlbum'
import { getPeriodTitle, groupTraces, shiftPeriod, buildWeekAlbum } from '../lib/timeline'
import { tracesOnDay } from '../lib/calendar'
import { getTimelineFocusForTrace } from '../lib/tracePreview'
import { toDateInputValue } from '../models/trace'
import './TimelinePage.css'

/**
 * @typedef {import('../lib/timeline').TimelineMode} TimelineMode
 * @typedef {import('../models/trace').Trace} Trace
 */

export default function TimelinePage() {
  const { traces } = useTraces()
  const locale = uiLocale()
  const [searchParams] = useSearchParams()
  const focusId = searchParams.get('trace')
  const focusTrace = focusId ? traces.find((trace) => trace.id === focusId) : null
  const focus = focusTrace ? getTimelineFocusForTrace(focusTrace) : null

  const [mode, setMode] = useState(/** @type {TimelineMode} */ (focus?.mode ?? 'calendar'))
  const [referenceDate, setReferenceDate] = useState(() => focus?.referenceDate ?? new Date())
  const [selectedDay, setSelectedDay] = useState(() => new Date())
  const [previewTrace, setPreviewTrace] = useState(/** @type {Trace|null} */ (null))

  // Arriving from a trace's "Timeline" link while already on this page.
  useEffect(() => {
    if (!focus) return
    setMode(focus.mode)
    setReferenceDate(focus.referenceDate)
    setPreviewTrace(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId])

  const periodTitle = useMemo(
    () => getPeriodTitle(mode, referenceDate),
    [mode, referenceDate, locale],
  )
  const groups = useMemo(
    () => groupTraces(traces, mode, referenceDate),
    [traces, mode, referenceDate, locale],
  )
  const hasVisibleGroups = groups.some((group) => group.traces.length > 0)
  const albumDays = useMemo(
    () => (mode === 'week' ? buildWeekAlbum(traces, referenceDate) : []),
    [traces, mode, referenceDate, locale],
  )

  const selectedKey = toDateInputValue(selectedDay)
  const selectedDayLabel = selectedDay.toLocaleDateString(uiLocale(), { month: 'long', day: 'numeric' })
  const dayTraces = useMemo(
    () => tracesOnDay(traces, selectedDay),
    [traces, selectedDay],
  )

  const step = (/** @type {-1 | 1} */ direction) => {
    const next = shiftPeriod(mode, referenceDate, direction)
    setReferenceDate(next)
    if (mode === 'calendar') setSelectedDay(next)
  }

  useEffect(() => {
    if (!focusId) return

    const timer = window.setTimeout(() => {
      document.getElementById(`timeline-trace-${focusId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }, 100)

    return () => window.clearTimeout(timer)
  }, [focusId, groups])

  return (
    <div className="timeline-page">
      <TimelineHeader
        periodTitle={periodTitle}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
      />
      <TimelineSwitcher mode={mode} onModeChange={setMode} />

      <div className="timeline-page__content">
        {mode === 'calendar' ? (
          <>
            <CalendarMonth
              traces={traces}
              referenceDate={referenceDate}
              selectedKey={selectedKey}
              onSelectDay={setSelectedDay}
              onSelectTrace={setPreviewTrace}
            />
            <div className="timeline-day">
              {dayTraces.length > 0 ? (
                <TimelineGroup
                  label={selectedDayLabel}
                  traces={dayTraces}
                  onSelect={setPreviewTrace}
                />
              ) : (
                <p className="timeline-day__empty">{selectedDayLabel}{translate("· 暂无记录")}</p>
              )}
            </div>
          </>
        ) : mode === 'year' ? (
          <>
            <YearStarMap
              traces={traces}
              year={referenceDate.getFullYear()}
              onSelect={setPreviewTrace}
            />
            {groups.map((group) => (
              <TimelineGroup
                key={group.key}
                label={translate(group.label)}
                traces={group.traces}
                highlightId={focusId}
                onSelect={setPreviewTrace}
              />
            ))}
          </>
        ) : mode === 'week' ? (
          albumDays.length > 0 ? (
            <WeekAlbum days={albumDays} onSelect={setPreviewTrace} />
          ) : (
            <div className="timeline-empty">
              <p className="timeline-empty__title">{translate("本周暂无记录")}</p>
              <p className="timeline-empty__hint">{translate("可以切换日期查看。")}</p>
            </div>
          )
        ) : traces.length === 0 ? (
          <div className="timeline-empty">
            <p className="timeline-empty__title">{translate("暂无记录")}</p>
            <p className="timeline-empty__hint">{translate("在首页新增记录。")}</p>
          </div>
        ) : !hasVisibleGroups ? (
          <div className="timeline-empty">
            <p className="timeline-empty__title">{translate("这段时间暂无记录")}</p>
            <p className="timeline-empty__hint">{translate("可以切换日期或视图。")}</p>
          </div>
        ) : (
          groups.map((group) => (
            <TimelineGroup
              key={group.key}
              label={translate(group.label)}
              traces={group.traces}
              highlightId={focusId}
              onSelect={setPreviewTrace}
            />
          ))
        )}
      </div>

      {previewTrace && (
        <TracePreview trace={previewTrace} onClose={() => setPreviewTrace(null)} />
      )}

      <BottomNavigation />
    </div>
  )
}
