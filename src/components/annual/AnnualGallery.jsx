import { translate } from '../../lib/i18n.js'
import AnnualCover from './AnnualCover'
import { shortMonth } from '../../lib/annual'

export default function AnnualGallery({ works, category, excluded = new Set(), onToggle, columns = 3, compact = false, metrics }) {
  const style = {
    '--annual-columns': columns,
    '--annual-column-gap': `${metrics?.gap ?? Math.max(6, 24 - columns * 2)}px`,
    '--annual-row-gap': `${metrics?.gap ?? Math.max(8, 30 - columns * 2)}px`,
    '--annual-caption-size': `${metrics?.fontSize ?? Math.max(7, 12 - columns / 3)}px`,
    '--annual-caption-gap': `${metrics?.captionGap ?? Math.max(3, 17 - columns)}px`,
  }
  return <div className={`annual-gallery annual-gallery--${category}${compact ? ' annual-gallery--compact' : ''}`} style={style}>
    {works.map(work => {
      const hidden = excluded.has(work.key)
      const content = <>
        <span className="annual-work__art"><AnnualCover trace={work.trace} /></span>
        <span className="annual-work__caption">
          {category === 'book' && <span className="annual-work__month" title={translate("{0}年{1}月读完", [work.date.getFullYear(), work.date.getMonth() + 1])}>{shortMonth(work.date)}</span>}
          {(!compact || category !== 'book') && <span className="annual-work__title">{work.trace.memory}</span>}
        </span>
      </>
      return onToggle
        ? <button key={work.key} className={`annual-work ${hidden ? 'annual-work--excluded' : ''}`} aria-pressed={!hidden} aria-label={`${hidden ? translate("加入") : translate("隐藏")}《${work.trace.memory}》`} onClick={() => onToggle(work.key)}>{content}</button>
        : <div key={work.key} className="annual-work" title={work.trace.memory}>{content}</div>
    })}
  </div>
}
