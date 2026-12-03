/**
 * @typedef {'candle'|'indigo'|'amber'|'classic-candle'|'classic-indigo'|'classic-amber'} Palette
 * @typedef {'paper'|'night'} Mode
 * @typedef {'glow'|'atlas'} Sky
 * @typedef {{ palette: Palette, mode: Mode, sky: Sky }} Appearance
 */

export const APPEARANCE_STORAGE_KEY = 'light-in-midnight-appearance'

/** @type {Appearance} */
export const DEFAULT_APPEARANCE = { palette: 'candle', mode: 'paper', sky: 'glow' }

export const PALETTE_OPTIONS = /** @type {{ value: Palette, label: string, hint: string, swatches: string[] }[]} */ ([
  { value: 'classic-candle', label: 'Candle', hint: '米白、靛紫与暖金', swatches: ['#f6f2e9','#3f3d89','#f2b457'] },
  { value: 'classic-indigo', label: 'Indigo', hint: '米白、靛紫与午夜蓝', swatches: ['#f5f5f0','#3f3d89','#15143a'] },
  { value: 'classic-amber', label: 'Amber', hint: '旧纸、棕墨与琥珀金', swatches: ['#f4ede0','#5b3a1f','#f0a640'] },
  { value: 'candle', label: '青绿', hint: '浅石色与深青文字', swatches: ['#f4f6f3', '#203c40', '#355b58'] },
  { value: 'indigo', label: '蓝灰', hint: '冷白底与蓝灰文字', swatches: ['#f2f5f8', '#293e54', '#3c5877'] },
  { value: 'amber', label: '暖褐', hint: '浅暖灰与褐色文字', swatches: ['#f6f4ef', '#493f31', '#6f5940'] },
])

export const MODE_OPTIONS = /** @type {{ value: Mode, label: string }[]} */ ([
  { value: 'paper', label: '浅色' },
  { value: 'night', label: '深色' },
])

export const SKY_OPTIONS = /** @type {{ value: Sky, label: string }[]} */ ([
  { value: 'glow', label: '深色星图' },
  { value: 'atlas', label: '浅色星图' },
])

/**
 * @param {unknown} raw
 * @returns {Appearance}
 */
export function parseAppearance(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_APPEARANCE }
  const record = /** @type {Record<string, unknown>} */ (raw)
  const pick = (/** @type {string} */ key, /** @type {{ value: string }[]} */ options) =>
    options.some((option) => option.value === record[key]) ? record[key] : DEFAULT_APPEARANCE[key]

  return /** @type {Appearance} */ ({
    palette: pick('palette', PALETTE_OPTIONS),
    mode: pick('mode', MODE_OPTIONS),
    sky: pick('sky', SKY_OPTIONS),
  })
}

/**
 * @returns {Appearance}
 */
export function loadAppearance() {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY)
    return raw ? parseAppearance(JSON.parse(raw)) : { ...DEFAULT_APPEARANCE }
  } catch {
    return { ...DEFAULT_APPEARANCE }
  }
}

/**
 * @param {Appearance} appearance
 */
export function saveAppearance(appearance) {
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(appearance))
  } catch {
    // Storage can be unavailable (private mode); the choice just won't persist.
  }
}
