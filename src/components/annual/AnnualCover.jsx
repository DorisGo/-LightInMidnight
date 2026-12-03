import { useState } from 'react'
import { exportableCoverUrl } from '../../lib/coverUrl'
import CoverImage from '../trace/CoverImage'

export default function AnnualCover({ trace }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="annual-cover">
      <span className="annual-cover__fallback" aria-hidden="true">{trace.memory}</span>
      {trace.cover && !failed && <CoverImage src={exportableCoverUrl(trace.cover)} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  )
}
