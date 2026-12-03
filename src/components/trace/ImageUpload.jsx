import { translate } from '../../lib/i18n.js'
import CoverImage from './CoverImage'
import { useEffect, useRef, useState } from 'react'
import { storeLocalImage, isLocalImage } from '../../lib/localImages'
import './ImageUpload.css'

export default function ImageUpload({ cover, onChange, onBusy, showPreview = true }) {
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(null)
  const previewRef = useRef(null)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    }
  }, [])
  function clearPreview() {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = null
    setPreview(null)
  }
  const [error, setError] = useState('')
  useEffect(() => { clearPreview() }, [cover])
  async function select(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    onBusy(true)
    setError('')
    try {
      const reference = await storeLocalImage(file, (blob) => {
        if (!mounted.current) return
        previewRef.current = URL.createObjectURL(blob)
        setPreview(previewRef.current)
      })
      if (mounted.current) onChange(reference)
    } catch (err) {
      if (!mounted.current) return
      clearPreview()
      setError(err?.message?.includes('choose') || err?.message?.includes('opened') || err?.message?.includes('prepare')
        ? err?.message : translate("图片保存失败，请重试或清理本机存储空间。"))
    } finally {
      if (mounted.current) {
        setBusy(false)
        onBusy(false)
      }
    }
  }
  return (
    <div className="image-upload">
      {showPreview && (preview || cover) && <CoverImage className="image-upload__preview" src={preview || cover} alt={translate("已选择的图片")} />}
      <label className="image-upload__button">
        {busy ? translate("正在保存图片…") : cover ? translate("更换图片") : translate("上传图片")}
        <input type="file" accept="image/*" disabled={busy} onChange={select} />
      </label>
      {cover && <button type="button" disabled={busy} onClick={() => { clearPreview(); onChange(null) }}>{translate("移除图片")}</button>}
      <p role="status">{busy ? translate("正在保存到本机…") : cover ? isLocalImage(cover) ? translate("图片已保存在本机，可离线查看。") : translate("目录封面，联网时加载。") : translate("支持上传本机图片，离线可用。")}</p>
      {error && <p role="alert">{translate(error)}</p>}
    </div>
  )
}
