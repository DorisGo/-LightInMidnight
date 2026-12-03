import { translate } from '../../lib/i18n.js'
import { useEffect, useId, useRef } from 'react'

export default function AnnualViewMenu({ value, max, onChange, onFit, fitLabel = translate("一屏显示"), label = translate("封面大小"), triggerRef }) {
  const menu = useRef(null)
  const inputId = useId()

  useEffect(() => {
    const dismissOutside = event => {
      if (menu.current?.open && !menu.current.contains(event.target)) menu.current.open = false
    }
    const dismissEscape = event => {
      if (event.key !== 'Escape' || !menu.current?.open) return
      event.preventDefault()
      event.stopPropagation()
      menu.current.open = false
      menu.current.querySelector('summary').focus()
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissEscape, true)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissEscape, true)
    }
  }, [])

  return <details ref={menu} className="annual-view-menu">
    <summary role="button" ref={triggerRef} aria-label={translate("视图设置")}>{translate("视图")}</summary>
    <div className="annual-view-menu__panel" role="group" aria-label={translate("视图调整")}>
      <label htmlFor={inputId}>{translate(label)}</label>
      <div className="annual-view-menu__size">
        <span>{translate("小")}</span>
        <input id={inputId} type="range" min="1" max={max} value={value} onChange={event => onChange(Number(event.target.value))} />
        <span>{translate("大")}</span>
      </div>
      <button className="annual-text-button" onClick={() => { menu.current.open = false; onFit() }}>{translate(fitLabel)}</button>
    </div>
  </details>
}
