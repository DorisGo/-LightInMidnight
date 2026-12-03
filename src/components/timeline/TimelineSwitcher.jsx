import { translate } from '../../lib/i18n.js'
import './TimelineSwitcher.css'

/** @typedef {import('../../lib/timeline').TimelineMode} TimelineMode */

const MODES = [
  { value: 'calendar', label: '月历' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '月份' },
  { value: 'year', label: '年度' },
]

/**
 * @param {{ mode: TimelineMode, onModeChange: (mode: TimelineMode) => void }} props
 */
export default function TimelineSwitcher({ mode, onModeChange }) {
  return (
    <div className="timeline-switcher" role="tablist" aria-label={translate("回看视图")}>
      {MODES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={mode === value}
          className={`timeline-switcher__option ${mode === value ? 'active' : ''}`}
          onClick={() => onModeChange(value)}
        >
          {translate(label)}
        </button>
      ))}
    </div>
  )
}
