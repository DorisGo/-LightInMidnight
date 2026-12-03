import { translate } from './i18n.js'
import { ANNUAL_CATEGORIES, shortMonth } from './annual.js'
import { exportableCoverUrl } from './coverUrl.js'
import { isLocalImage, loadLocalImage } from './localImages.js'

export const POSTER_PAGE_SIZE = 48
const WIDTH = 1080
const INK = '#3f3d89'
const PAPER = '#f6f2e9'
const SERIF = '"Noto Serif SC", "Songti SC", Georgia, serif'

function lines(context, text, maxWidth, maxLines = 2) {
  const result = []
  let line = ''
  for (const character of String(text)) {
    if (context.measureText(line + character).width > maxWidth && line) {
      result.push(line)
      line = character
    } else line += character
  }
  if (line) result.push(line)
  if (result.length > maxLines) {
    result.length = maxLines
    let last = result[maxLines - 1]
    while (last && context.measureText(last + '…').width > maxWidth) last = last.slice(0, -1)
    result[maxLines - 1] = last + '…'
  }
  return result
}

async function coverImage(source, signal) {
  if (!source) return null
  let objectUrl
  try {
    let src = exportableCoverUrl(source)
    if (isLocalImage(source)) {
      const blob = await loadLocalImage(source)
      if (!blob) return null
      src = objectUrl = URL.createObjectURL(blob)
    }
    if (signal?.aborted) return null
    return await new Promise(resolve => {
      const image = new Image()
      const finish = value => {
        clearTimeout(timer)
        signal?.removeEventListener('abort', cancel)
        image.onload = null
        image.onerror = null
        resolve(value)
      }
      const cancel = () => { image.src = ''; finish(null) }
      const timer = setTimeout(cancel, 7000)
      signal?.addEventListener('abort', cancel, { once: true })
      image.onload = () => finish(image)
      image.onerror = () => finish(null)
      // Do not taint the canvas when a remote cover disallows cross-origin export.
      image.crossOrigin = 'anonymous'
      image.src = src
    })
  } catch {
    return null
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  }
}

function drawCover(context, work, image, x, y, width, height) {
  context.save()
  context.beginPath()
  context.rect(x, y, width, height)
  context.clip()
  if (image) {
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
    const w = image.naturalWidth * scale
    const h = image.naturalHeight * scale
    context.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h)
  } else {
    context.fillStyle = '#e9e5dc'
    context.fillRect(x, y, width, height)
    context.fillStyle = INK
    context.font = `26px ${SERIF}`
    lines(context, work.trace.memory, width - 36, 4).forEach((line, row) => context.fillText(line, x + 18, y + 47 + row * 37))
  }
  context.restore()
}

/** Preview and download use the very same rendered PNGs. Each page is bounded for mobile canvases. */
export async function renderAnnualPosters({ works, year, category, onProgress, signal }) {
  if (!works.length || !ANNUAL_CATEGORIES[category]) throw new Error(translate("请先选择要导出的作品。"))
  signal?.throwIfAborted()
  const meta = ANNUAL_CATEGORIES[category]
  // Wait briefly for fonts, while keeping offline exports available.
  await Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise(resolve => setTimeout(resolve, 1500))])
  const pageCount = Math.ceil(works.length / POSTER_PAGE_SIZE)
  const pages = []
  let missingCovers = 0
  let completed = 0
  for (let page = 0; page < pageCount; page += 1) {
    signal?.throwIfAborted()
    const chunk = works.slice(page * POSTER_PAGE_SIZE, (page + 1) * POSTER_PAGE_SIZE)
    const square = category === 'music'
    const coverHeight = square ? 206 : 282
    const rowHeight = coverHeight + 100
    const height = 360 + Math.ceil(chunk.length / 4) * rowHeight + 105
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error(translate("无法创建海报，请重试。"))
    context.fillStyle = PAPER
    context.fillRect(0, 0, WIDTH, height)
    context.fillStyle = INK
    context.font = '17px Georgia, serif'
    context.fillText('L I G H T   I N   M I D N I G H T', 72, 72)
    context.font = `116px Georgia, serif`
    context.fillText(String(year), 70, 205)
    context.font = `39px ${SERIF}`
    context.fillText(translate(meta.title), 74, 269)
    context.textAlign = 'right'
    context.font = `21px ${SERIF}`
    const unitWidth = context.measureText(translate(meta.unit, [works.length])).width
    context.fillText(translate(meta.unit, [works.length]), 1006, 203)
    context.font = '88px Georgia, serif'
    context.fillText(String(works.length), 996 - unitWidth, 203)
    context.font = `21px ${SERIF}`
    context.fillText(translate(meta.countLabel), 1006, 261)
    context.textAlign = 'left'
    context.strokeStyle = 'rgba(63,61,137,0.23)'
    context.beginPath()
    context.moveTo(72, 310)
    context.lineTo(1008, 310)
    context.stroke()
    // Six concurrent image loads at most; local photos and remote covers share the same path.
    for (let offset = 0; offset < chunk.length; offset += 6) {
      const batch = chunk.slice(offset, offset + 6)
      const images = await Promise.all(batch.map(work => coverImage(work.trace.cover, signal)))
      signal?.throwIfAborted()
      batch.forEach((work, batchIndex) => {
        const i = offset + batchIndex
        const x = 74 + (i % 4) * 244
        const y = 360 + Math.floor(i / 4) * rowHeight
        if (!images[batchIndex]) missingCovers += 1
        drawCover(context, work, images[batchIndex], x, y, 204, coverHeight)
        context.fillStyle = INK
        let titleX = x
        let titleWidth = 204
        if (category === 'book') {
          context.font = '17px Georgia, serif'
          context.fillText(shortMonth(work.date), x, y + coverHeight + 45)
          titleX += 38
          titleWidth -= 38
        }
        context.font = `17px ${SERIF}`
        lines(context, work.trace.memory, titleWidth, 2).forEach((line, row) => context.fillText(line, titleX, y + coverHeight + 45 + row * 24))
        completed += 1
        onProgress?.(completed, works.length)
      })
    }
    if (pageCount > 1) {
      context.textAlign = 'center'
      context.fillStyle = '#716d89'
      context.font = `16px ${SERIF}`
      context.fillText(translate("{0} / {1} · 本页 {2} 件", [page + 1, pageCount, chunk.length]), WIDTH / 2, height - 37)
    }
    const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error(translate("海报生成失败，请重试。"))), 'image/png'))
    pages.push({ blob, filename: `LightInMidnight-${year}-${category}${pageCount > 1 ? `-${page + 1}` : ''}.png`, width: WIDTH, height })
    // Release the large pixel buffer before rendering the next page.
    canvas.width = 1
    canvas.height = 1
  }
  return { pages, missingCovers }
}
