import { translate, uiLocale } from '../lib/i18n.js'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTraces } from '../context/TraceContext'
import { useNow } from '../lab/home/useNow'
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
  const home = useRef(null)
  const ongoing = useMemo(() => traces.filter(t => t.span?.status === 'ongoing').sort((a,b) => (a.category === 'book' ? 0 : 1) - (b.category === 'book' ? 0 : 1)), [traces])
  const marked = useMemo(() => new Set(traces.filter(t => t.span?.sessions.includes(todayKey)).map(t => t.id)), [traces, todayKey])
  const year = now.getFullYear()
  const counts = ['book','movie','music'].map(category => annualCollection(traces, year, category).works.length)
  const closeSheet = () => {setSheetOpen(false); requestAnimationFrame(() => home.current?.querySelector('.clock-home__time')?.focus())}
  return (
    <div className="home-page">
      <main ref={home} className="record-home">
        <div className="record-home__today"><div><h1>{now.toLocaleDateString(uiLocale(), {month:'long',day:'numeric',weekday:'long'})}</h1><p>{year}</p></div></div>
        <div className="record-home__clock"><RecordDial traces={traces} now={now} onAdd={() => setSheetOpen(true)} onSelect={setPreview} /></div>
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
    </div>
  )
}
