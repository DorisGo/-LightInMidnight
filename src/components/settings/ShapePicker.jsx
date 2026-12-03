import { translate } from '../../lib/i18n.js'
import { useEffect, useRef } from 'react'
import MarkShape from '../MarkShape'
import { SHAPE_LABELS, SHAPE_PREFERENCE_OPTIONS } from '../../models/shapePreferences'
import './ShapePicker.css'

/**
 * @typedef {import('../../models/shapePreferences').ShapePreference} ShapePreference
 * @typedef {import('../../models/shapePreferences').MarkShapeType} MarkShapeType
 */

/**
 * @param {{
 *   selected: ShapePreference,
 *   onSelect: (shape: ShapePreference) => void,
 *   onClose: () => void,
 * }} props
 */
export default function ShapePicker({ selected, onSelect, onClose }) {
  const panel = useRef(null)
  useEffect(() => {const previous = document.activeElement;panel.current?.showModal();return () => previous?.focus?.()}, [])
  return (
    <div className="shape-picker">
      <dialog ref={panel} className="shape-picker__panel" aria-label={translate("选择符号")} onCancel={onClose}>
        <header className="shape-picker__header"><span>{translate("选择符号")}</span><button onClick={onClose}>{translate("关闭")}</button></header>


        <div className="shape-picker__grid">
          {SHAPE_PREFERENCE_OPTIONS.map((shape) => {
            const previewType = shape === 'random' ? 'star' : /** @type {MarkShapeType} */ (shape)

            return (
              <button
                key={shape}
                type="button"
                className={`shape-picker__option ${selected === shape ? 'active' : ''}`}
                onClick={() => onSelect(shape)}
                aria-label={translate(SHAPE_LABELS[shape])}
              >
                <span className="shape-picker__icon" aria-hidden="true">
                  {shape === 'random' ? (
                    <span className="shape-picker__random">?</span>
                  ) : (
                    <MarkShape type={previewType} size={24} />
                  )}
                </span>
                <span className="shape-picker__label">{translate(SHAPE_LABELS[shape])}</span>
              </button>
            )
          })}
        </div>
      </dialog>
    </div>
  )
}
