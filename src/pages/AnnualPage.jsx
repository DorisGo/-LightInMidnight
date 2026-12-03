import { translate } from '../lib/i18n.js'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTraces } from '../context/TraceContext'
import { ANNUAL_CATEGORIES, annualCollection, annualYears } from '../lib/annual'
import BottomNavigation from '../components/home/BottomNavigation'
import AnnualGallery from '../components/annual/AnnualGallery'
import AnnualViewMenu from '../components/annual/AnnualViewMenu'
import AnnualOverview from '../components/annual/AnnualOverview'
import PosterPreview from '../components/annual/PosterPreview'
import './AnnualPage.css'

export default function AnnualPage() {
  const { traces } = useTraces()
  const navigate = useNavigate()
  const exportButton = useRef(null)
  const overviewButton = useRef(null)
  const [year, setYear] = useState(new Date().getFullYear())
  const [category, setCategory] = useState('book')
  const [excluded, setExcluded] = useState(new Set())
  const [preview, setPreview] = useState(false)
  const [overview, setOverview] = useState(false)
  const [columns, setColumns] = useState(3)
  const years = useMemo(() => annualYears(traces), [traces])
  const collection = useMemo(() => annualCollection(traces, year, category), [traces, year, category])
  const selected = useMemo(() => collection.works.filter(work => !excluded.has(work.key)), [collection, excluded])
  const counts = useMemo(() => Object.keys(ANNUAL_CATEGORIES).map(key => ({ category: key, ...annualCollection(traces, year, key) })), [traces, year])
  const meta = ANNUAL_CATEGORIES[category]
  const changeCategory = value => { setCategory(value); setExcluded(new Set()) }
  const toggle = key => setExcluded(previous => {
    const next = new Set(previous)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  })

  return (
    <div className="annual-page">
      <div className="annual-page__scroll">
        <header className="annual-header">
          <button className="annual-back" onClick={() => navigate('/')}>{translate("‹ 返回首页")}</button>
          <div className="annual-header__title-row">
            <h1>{translate("年度收藏")}</h1>
            <div className="annual-header__actions">
            <label className="annual-year"><span className="sr-only">{translate("选择年份")}</span>
              <select value={year} onChange={event => { setYear(Number(event.target.value)); setExcluded(new Set()) }}>
                {years.map(value => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            {collection.works.length > 0 && <AnnualViewMenu triggerRef={overviewButton} value={9 - columns} max={7} onChange={value => setColumns(9 - value)} onFit={() => setOverview(true)} />}
            </div>
          </div>
        </header>

        <div className="annual-categories" role="group" aria-label={translate("作品类别")}>
          {counts.map(item => <button key={item.category} aria-pressed={category === item.category} onClick={() => changeCategory(item.category)}>
            <span>{translate(ANNUAL_CATEGORIES[item.category].label)}</span>
            <strong>{item.works.length}</strong>
            <span>{translate(ANNUAL_CATEGORIES[item.category].unit, [item.works.length])}</span>
          </button>)}
        </div>


        {collection.works.length ? <>
          <div className="annual-selection">
            <span>{translate('已选 {0} / {1} 件', [selected.length, collection.works.length])}</span>
            <button className="annual-text-button" onClick={() => setExcluded(excluded.size ? new Set() : new Set(collection.works.map(work => work.key)))}>{excluded.size ? translate("全选") : translate("取消全选")}</button>
          </div>
          <p className="annual-hint annual-selection-hint">{translate("点按封面可从海报中隐藏，再点一次恢复。")}</p>
          <AnnualGallery works={collection.works} category={category} excluded={excluded} onToggle={toggle} columns={columns} />
        </> : <div className="annual-empty">
          <h2>{translate('暂无{0}记录', [translate(meta.label)])}</h2>
          <button className="annual-secondary" onClick={() => navigate('/')}>{translate("去记录")}</button>
        </div>}
      </div>
      <div className="annual-export-bar">
        <span>{selected.length} {translate(meta.unit, [selected.length])}</span>
        <button ref={exportButton} className="annual-primary" disabled={!selected.length} onClick={() => setPreview(true)}>{translate("预览并导出")}</button>
      </div>
      <BottomNavigation />
      {overview && <AnnualOverview works={collection.works} year={year} category={category} returnFocusRef={overviewButton} onClose={() => setOverview(false)} />}
      {preview && <PosterPreview returnFocusRef={exportButton} works={selected} year={year} category={category} onClose={() => setPreview(false)} />}
    </div>
  )
}
