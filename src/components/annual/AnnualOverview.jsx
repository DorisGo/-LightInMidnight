import { translate } from '../../lib/i18n.js'
import { useEffect, useRef, useState } from 'react'
import AnnualViewMenu from './AnnualViewMenu'
import AnnualGallery from './AnnualGallery'
import { ANNUAL_CATEGORIES } from '../../lib/annual'
import { fitAnnualColumns, overviewMetrics } from '../../lib/annualView'

export default function AnnualOverview({ works, year, category, onClose, returnFocusRef }) {
  const dialog = useRef(null)
  const stage = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [manualColumns, setManualColumns] = useState(null)
  const fittingColumns = fitAnnualColumns(works.length, size.width, size.height, category)
  const columns = manualColumns ?? fittingColumns
  const maxColumns = Math.max(12, fittingColumns)
  const metrics = overviewMetrics(columns, size.width, category)
  const meta = ANNUAL_CATEGORIES[category]

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(stage.current)
    return () => {
      observer.disconnect()
      element.close()
      requestAnimationFrame(() => returnFocusRef.current?.focus())
    }
  }, [returnFocusRef])

  return <dialog ref={dialog} className="annual-overview" aria-labelledby="annual-overview-title" onCancel={onClose}>
    <header className="annual-overview__header">
      <h2 id="annual-overview-title">{year} {translate(meta.label)}<span>{works.length} {translate(meta.unit, [works.length])}</span></h2>
      <div className="annual-header__actions">
        <AnnualViewMenu value={maxColumns + 1 - columns} max={maxColumns} onChange={value => setManualColumns(maxColumns + 1 - value)} onFit={() => setManualColumns(null)} fitLabel={translate("适应一屏")} label={translate("总览封面大小")} />
        <button className="annual-text-button" onClick={onClose}>{translate("关闭")}</button>
      </div>
    </header>
    <div ref={stage} className="annual-overview__stage">
      {size.width > 0 && <AnnualGallery works={works} category={category} columns={columns} compact metrics={metrics} />}
    </div>
  </dialog>
}
