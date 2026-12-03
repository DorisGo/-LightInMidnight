import { translate, uiLocale } from '../../lib/i18n.js'
import { angleFor, angleForHour, polar, dialStars } from '../../lab/home/dialGeometry'
import { formatClock } from '../../lab/home/useNow'

const ROMAN = ['XXIV','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII']

export default function RecordDial({ traces, now, onSelect }) {
  const stars = dialStars(traces, now, { todayRing: 73, ringStep: 6, pastDays: 6 })
  const hand = angleFor(now) * 180 / Math.PI
  const activate = (event, trace) => {
    if (event.key === 'Enter' || event.key === ' ') {event.preventDefault();onSelect?.(trace)}
  }
  return (
    <svg className="record-dial" viewBox="0 0 360 360" role="group" aria-label={translate("24 小时罗马钟盘，今天及前六天的记录")}>
      <circle className="record-dial__face" cx="180" cy="180" r="169" />
      <circle className="record-dial__rim" cx="180" cy="180" r="168" />
      <circle className="record-dial__rim record-dial__rim--inner" cx="180" cy="180" r="160" />
      {Array.from({length:96},(_,i) => {
        const a=angleForHour(i/4), p=polar(157,a), q=polar(i%4===0?150:154,a)
        return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={`record-dial__tick ${i%4===0?'record-dial__tick--hour':''}`} />
      })}
      {ROMAN.map((label,hour) => {
        const a=angleForHour(hour), p=polar(135,a)
        const rotation=hour>6&&hour<18?hour*15+180:hour*15
        return <text key={hour} x={p.x} y={p.y} transform={`rotate(${rotation} ${p.x} ${p.y})`} className={`record-dial__roman ${hour%6===0?'record-dial__roman--quarter':''}`}>{translate(label)}</text>
      })}
      <circle className="record-dial__chapter" cx="180" cy="180" r="116" />
      {Array.from({length:7},(_,i)=><circle key={i} cx="180" cy="180" r={73+i*6} className={`record-dial__ring ${i===0?'record-dial__ring--today':''}`} />)}
      <g className="record-dial__hand" transform={`translate(180 180) rotate(${hand})`} aria-hidden="true">
        <path d="M-24 0 0-2.4 135-1 146 0 135 1 0 2.4Z" />
        <path className="record-dial__lozenge" d="m116 0 6-3 8 3-8 3Z" />
      </g>
      <circle className="record-dial__pin" cx="180" cy="180" r="5" />
      <circle className="record-dial__pin-center" cx="180" cy="180" r="1.5" />
      <text className="record-dial__time" x="180" y="218">{formatClock(now)}</text>
      {stars.map(s=><g key={s.trace.id} className="record-dial__record" role="button" tabIndex={0} aria-label={s.trace.memory} onClick={()=>onSelect?.(s.trace)} onKeyDown={e=>activate(e,s.trace)}>
        <title>{s.trace.memory} · {s.trace.recordedAt.toLocaleString(uiLocale())}</title>
        <circle cx={s.x} cy={s.y} r="14" className="record-dial__hit" />
        <circle cx={s.x} cy={s.y} r={s.day===0?3.1:2.2} className={`record-dial__dot ${s.day===0?'record-dial__dot--today':''}`} />
      </g>)}
    </svg>
  )
}
