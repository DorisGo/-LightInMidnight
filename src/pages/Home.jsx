import { translate, uiLocale } from '../lib/i18n.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTraces } from '../context/TraceContext'
import { useNow } from '../lab/home/useNow'
import { dialStars } from '../lab/home/dialGeometry'
import QuickAddSheet from '../components/add/QuickAddSheet'
import TracePreview from '../components/home/TracePreview'
import TraceThumb from '../components/trace/TraceThumb'
import RecordDial from '../components/home/RecordDial'
import BottomNavigation from '../components/home/BottomNavigation'
import { toDateInputValue } from '../models/trace'
import { annualCollection } from '../lib/annual'
import './Home.css'


export default function Home() {
  const { traces, addTrace, toggleSession, changeSpanStatus } = useTraces()
  const now = useNow(), todayKey = toDateInputValue(now)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [preview, setPreview] = useState(null)
  const [dialOpen, setDialOpen] = useState(false)
  const dialog = useRef(null), addButton = useRef(null)
  const ongoing = useMemo(() => traces.filter(t => t.span?.status === 'ongoing').sort((a,b) => (a.category === 'book' ? 0 : 1) - (b.category === 'book' ? 0 : 1)), [traces])
  const marked = useMemo(() => new Set(traces.filter(t => t.span?.sessions.includes(todayKey)).map(t => t.id)), [traces, todayKey])
  const dialRecords = useMemo(() => dialStars(traces,now,{todayRing:73,ringStep:6,pastDays:6}).map(point => point.trace).reverse(), [traces,now])
  const year = now.getFullYear()
  const counts = ['book','movie','music'].map(category => annualCollection(traces, year, category).works.length)
  useEffect(() => { if (dialOpen) dialog.current?.showModal() }, [dialOpen])
  const closeSheet = () => {setSheetOpen(false); addButton.current?.focus()}
  return (
    <div className="home-page">
      <main className="record-home">
        <header className="record-home__header"><span>Light In Midnight</span><button ref={addButton} className="record-home__add" onClick={() => setSheetOpen(true)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14" /></svg>{translate("新增")}</button></header>
        <div className="record-home__today"><div><h1>{now.toLocaleDateString(uiLocale(), {month:'long',day:'numeric',weekday:'long'})}</h1><p>{year}</p></div></div>
        <div className="record-home__clock"><RecordDial traces={traces} now={now} onAdd={() => setSheetOpen(true)} onSelect={setPreview} /><button className="record-home__clock-expand" aria-label={translate("查看钟盘")} onClick={() => setDialOpen(true)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" /></svg></button></div>
        <section aria-label={translate("进行中的记录")}>
          <div className="record-home__section"><h2>{ongoing.every(t => t.category === 'book') ? translate("正在读") : translate("进行中")}</h2><span>{ongoing.length > 0 ? translate("{0} 项", [ongoing.length]) : ''}</span></div>
          {ongoing.length ? (
            <div className="record-home__ongoing">
              {ongoing.map((trace, index) => (
                <article key={trace.id} className="reading-row" style={{ '--cover-tilt': `${[-5, 4, -3, 5][index % 4]}deg` }}>
                  <button className="reading-row__open" onClick={() => setPreview(trace)} aria-label={translate('查看{0}', [trace.memory])}>
                    <TraceThumb trace={trace} width={104} />
                  </button>
                  <button className="reading-row__title" onClick={() => setPreview(trace)}>{trace.memory}</button>
                  <div className="reading-row__actions">
                    <button aria-pressed={marked.has(trace.id)} onClick={() => toggleSession(trace.id, todayKey)}>
                      {marked.has(trace.id) ? translate('今日已记录') : translate('记录今天')}
                    </button>
                    <button aria-label={translate('完成{0}', [trace.memory])} onClick={() => changeSpanStatus(trace.id, 'finished')}>
                      {trace.category === 'book' ? translate('读完') : translate('完成')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="record-home__empty">{translate('暂无进行中的记录')}</p>}

        </section>
        <Link className="record-home__annual" to="/annual"><strong>{translate("{0} 年度收藏", [year])}</strong><span>{translate("书籍")} {counts[0]}{translate("· 影视")}{counts[1]}{translate("· 音乐")}{counts[2]}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-5-5 5 5-5 5" /></svg></span></Link>
      </main>
      <BottomNavigation />
      {sheetOpen && <QuickAddSheet ongoing={ongoing} sessionKeys={marked} onSession={t => toggleSession(t.id,todayKey)} onSave={input => {addTrace({...input,recordedAt:new Date()});closeSheet()}} onClose={closeSheet} />}
      {preview && <TracePreview trace={preview} onClose={() => setPreview(null)} />}
      {dialOpen && <dialog ref={dialog} className="record-clock-dialog" aria-label={translate("钟盘")} onCancel={() => setDialOpen(false)} onClose={() => setDialOpen(false)}><header><h2>{translate("钟盘")}</h2><button onClick={() => dialog.current?.close()}>{translate("关闭")}</button></header><RecordDial traces={traces} now={now} expanded onAdd={() => {dialog.current?.close();setSheetOpen(true)}} onSelect={t => {dialog.current?.close();setPreview(t)}} /><p>{translate("24 小时 · 从内到外为今天及前六天的记录")}</p>{dialRecords.length > 0 ? <div className="record-clock-dialog__records" aria-label={translate("近七天记录")}>{dialRecords.map(t => <button key={t.id} onClick={() => {dialog.current?.close();setPreview(t)}}><time dateTime={t.recordedAt.toISOString()}>{t.recordedAt.toLocaleString(uiLocale(),{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})}</time><span>{t.memory}</span></button>)}</div> : <p>{translate("近七天暂无单日记录")}</p>}<button className="record-home__add" onClick={() => {dialog.current?.close();setSheetOpen(true)}}>{translate("新增记录")}</button></dialog>}
    </div>
  )
}
