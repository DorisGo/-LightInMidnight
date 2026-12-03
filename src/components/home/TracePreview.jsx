import { translate } from '../../lib/i18n.js'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import TraceThumb from '../trace/TraceThumb'
import { useTraces } from '../../context/TraceContext'
import { previewNote } from '../../lib/tracePreview'
import { formatTraceDates } from '../../lib/timeline'
import { toDateInputValue, CATEGORY_LABELS } from '../../models/trace'
import './TracePreview.css'

export default function TracePreview({ trace: selected, onClose }) {
  const navigate = useNavigate(), dialog = useRef(null)
  const { traces, toggleSession, changeSpanStatus } = useTraces()
  const trace = traces.find(t => t.id === selected.id) ?? selected
  const todayKey = toDateInputValue(new Date())
  const ongoing = trace.span?.status === 'ongoing'
  const marked = trace.span?.sessions.includes(todayKey) ?? false
  useEffect(() => { const previous = document.activeElement; dialog.current?.showModal(); return () => {previous?.focus?.()} }, [])
  return <dialog ref={dialog} className="trace-preview" aria-label={trace.memory} onCancel={onClose} onClose={onClose}>
    <header><span>{translate(CATEGORY_LABELS[trace.category])}</span><button onClick={onClose}>{translate("关闭")}</button></header>
    <div className="trace-preview__identity">{trace.cover && <TraceThumb trace={trace} width={76} />}<div><h2>{trace.memory}</h2>{trace.subtitle && <p>{trace.subtitle}</p>}<time dateTime={trace.occurredAt.toISOString()}>{formatTraceDates(trace)}</time></div></div>
    {ongoing && <div className="trace-preview__span-actions"><button className="trace-preview__chip" aria-pressed={marked} onClick={() => toggleSession(trace.id,todayKey)}>{marked ? translate("今日已记录") : translate("记录今天")}</button><button className="trace-preview__chip" onClick={() => changeSpanStatus(trace.id,'finished')}>{translate("今天完成")}</button></div>}
    {previewNote(trace.note) && <p className="trace-preview__note">{previewNote(trace.note)}</p>}
    <div className="trace-preview__actions"><button onClick={() => navigate(`/trace/${trace.id}/edit`)}>{translate("编辑记录")}</button><button onClick={() => navigate(`/timeline?trace=${trace.id}`)}>{translate("在回看中查看")}</button></div>
  </dialog>
}
