import { translate } from '../../lib/i18n.js'
import { useEffect, useRef, useState } from 'react'
import { renderAnnualPosters } from '../../lib/annualPoster'

export default function PosterPreview({ works, year, category, onClose, returnFocusRef }) {
  const dialog = useRef(null)
  const [result, setResult] = useState(null)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [shareError, setShareError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [pageIndex, setPageIndex] = useState(0)

  useEffect(() => {
    const element = dialog.current
    const previousFocus = document.activeElement
    element.showModal()
    return () => {
      element.close()
      requestAnimationFrame(() => (returnFocusRef?.current ?? previousFocus)?.focus())
    }
  }, [returnFocusRef])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    let urls = []
    setResult(null)
    setError('')
    setProgress(0)
    setPageIndex(0)
    renderAnnualPosters({ works, year, category, signal: controller.signal, onProgress: count => { if (active) setProgress(count) } })
      .then(value => {
        if (!active) return
        const pages = value.pages.map(page => ({ ...page, url: URL.createObjectURL(page.blob) }))
        urls = pages.map(page => page.url)
        setResult({ ...value, pages })
      })
      .catch(() => { if (active) setError(translate("海报生成失败，请重试。你的记录仍然保留。")) })
    return () => {
      active = false
      controller.abort()
      urls.forEach(url => URL.revokeObjectURL(url))
    }
  }, [works, year, category, attempt])

  const current = result?.pages[pageIndex]
  const file = current ? new File([current.blob], current.filename, { type: 'image/png' }) : null
  const canShare = file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  const share = async () => {
    try {
      setShareError('')
      await navigator.share({ files: [file], title: translate("{0} 年度收藏", [year]) })
    } catch (err) {
      if (err.name !== 'AbortError') setShareError(translate("暂时无法分享，请使用保存 PNG。"))
    }
  }

  return (
    <dialog ref={dialog} className="poster-dialog" aria-labelledby="poster-title" onCancel={onClose}>
      <header className="poster-dialog__header">
        <h2 id="poster-title">{translate("年度海报预览")}</h2>
        <button className="annual-text-button" onClick={onClose}>{translate("关闭")}</button>
      </header>
      <div className="poster-dialog__body">
        {error ? <div role="alert"><p>{translate(error)}</p><button className="annual-primary" onClick={() => setAttempt(value => value + 1)}>{translate("重试")}</button></div>
          : !result ? <p role="status">{translate("正在准备封面与海报…")}{progress} / {works.length}</p>
            : <>
              <p className="annual-hint">{translate("共 {0} 件作品 · {1} 张海报", [works.length, result.pages.length])}{result.pages.length > 1 ? translate("，每张最多 48 件，所有作品均已保留。") : ''}</p>
              {result.missingCovers > 0 && <p className="annual-hint" role="status">{translate('{0} 个封面缺失或无法用于导出，已替换为标题卡片，作品数不受影响。', [result.missingCovers])}</p>}
              <img className="poster-dialog__image" src={current.url} alt={translate("{0} 年度收藏海报，第 {1} 张，共 {2} 张", [year, pageIndex + 1, result.pages.length])} />
            </>}
      </div>
      {current && <footer className="poster-dialog__actions">
        {result.pages.length > 1 && <div className="poster-dialog__pager">
          <button onClick={() => setPageIndex(value => value - 1)} disabled={pageIndex === 0} aria-label={translate("上一张海报")}>‹</button>
          <span>{pageIndex + 1} / {result.pages.length}</span>
          <button onClick={() => setPageIndex(value => value + 1)} disabled={pageIndex === result.pages.length - 1} aria-label={translate("下一张海报")}>›</button>
        </div>}
        <a className="annual-primary" href={current.url} download={current.filename}>{translate(result.pages.length > 1 ? '保存本张 PNG' : '保存 PNG')}</a>
        {canShare && <button className="annual-secondary" onClick={share}>{translate("分享 / 存到相册")}</button>}
        {shareError && <p role="alert">{translate(shareError)}</p>}
        <p className="annual-hint">{translate("也可以长按海报保存图片。")}</p>
      </footer>}
    </dialog>
  )
}
