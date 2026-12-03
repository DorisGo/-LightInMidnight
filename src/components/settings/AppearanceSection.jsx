import { translate } from '../../lib/i18n.js'
import { useAppearance } from '../../context/AppearanceContext'
import { PALETTE_OPTIONS, MODE_OPTIONS, SKY_OPTIONS } from '../../models/appearance'
import './AppearanceSection.css'

/**
 * @template {string} T
 * @param {{ label: string, options: { value: T, label: string }[], value: T, onChange: (value: T) => void }} props
 */
function Segmented({ label, options, value, onChange }) {
  return (
    <div className="appearance__segmented" role="radiogroup" aria-label={translate(label)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          className={`appearance__segment ${value === option.value ? 'active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {translate(option.label)}
        </button>
      ))}
    </div>
  )
}

export default function AppearanceSection() {
  const { appearance, setAppearance } = useAppearance()

  return (
    <section className="appearance">
      <h2 className="appearance__title">{translate("外观")}</h2>
      <p className="appearance__hint">{translate("选择配色与显示模式。")}</p>

      <div className="appearance__palettes" role="radiogroup" aria-label={translate("配色")}>
        {PALETTE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={appearance.palette === option.value}
            className={`appearance__palette ${appearance.palette === option.value ? 'active' : ''}`}
            onClick={() => setAppearance({ palette: option.value })}
          >
            <span className="appearance__swatches" aria-hidden="true">
              {option.swatches.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </span>
            <span className="appearance__palette-text">
              <span className="appearance__palette-name">{translate(option.label)}</span>
              <span className="appearance__palette-hint">{translate(option.hint)}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="appearance__row">
        <span className="appearance__label">{translate("显示模式")}</span>
        <Segmented
          label={translate("显示模式")}
          options={MODE_OPTIONS}
          value={appearance.mode}
          onChange={(mode) => setAppearance({ mode })}
        />
      </div>

      {appearance.mode === 'paper' && (
        <div className="appearance__row">
          <span className="appearance__label">{translate("年度星图")}</span>
          <Segmented
            label={translate("年度星图")}
            options={SKY_OPTIONS}
            value={appearance.sky}
            onChange={(sky) => setAppearance({ sky })}
          />
        </div>
      )}
    </section>
  )
}
