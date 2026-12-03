import { translate, uiLocale } from '../../lib/i18n.js'
import { useId, useMemo } from 'react'
import { buildStarMap, monthMarks, todayMark, SIZE } from '../../lib/starmap'
import './YearStarMap.css'

const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']
const BACKGROUND_STARS = Array.from({length:90},(_,i) => ({
  x: ((i*137.508+19)%360), y:((i*i*29.7+i*47.3+11)%360),
  size:i%11===0?.85:.45, opacity:i%7===0?.35:.16,
}))

export default function YearStarMap({ traces, year, onSelect }) {
  const id=useId().replace(/:/g,'')
  const { stars, arcs, links }=useMemo(()=>buildStarMap(traces,year),[traces,year])
  const months=useMemo(()=>monthMarks(year),[year])
  const now=todayMark(new Date(),year)
  const count=stars.length+arcs.length
  const handleKey=(e,trace)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(trace)}}
  return <figure className="star-map" aria-label={translate("{0} 年度星图", [year])}>
    <header className="star-map__header"><h2>{year}</h2><span>{translate("{0} 条记录", [count])}</span></header>
    <svg className="star-map__sky" viewBox={`0 0 ${SIZE} ${SIZE}`} role="group" aria-label={translate("按月份分布的星点与持续记录弧线")}>
      <defs><filter id={`sky-soft-${id}`} x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2" /></filter></defs>
      <g className="star-map__background" aria-hidden="true">{BACKGROUND_STARS.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.size} opacity={s.opacity} />)}</g>
      {months.map(({month,tickFrom,tickTo,label})=><g key={month} className="star-map__month-mark" aria-hidden="true"><line className="star-map__tick" x1={tickFrom.x} y1={tickFrom.y} x2={tickTo.x} y2={tickTo.y} /><text className="star-map__month" x={label.x} y={label.y}>{MONTHS[month]}</text></g>)}
      {now&&<circle className="star-map__today" cx={now.to.x} cy={now.to.y} r="1.6"><title>{translate("今天")}</title></circle>}
      {links.map((line,i)=><line key={i} className="star-map__link" {...line} />)}
      {arcs.map(arc=>{
        const status=arc.trace.span?.status??'ongoing'
        return <g key={arc.trace.id} className={`star-map__arc star-map__arc--${status}`} role="button" tabIndex={0} aria-label={arc.trace.memory} onClick={()=>onSelect(arc.trace)} onKeyDown={e=>handleKey(e,arc.trace)}>
          <title>{arc.trace.memory}</title>
          <path className="star-map__arc-hit" d={arc.path} />
          <path className="star-map__arc-line" d={arc.path} />
          {arc.sessions.map((p,i)=><circle key={i} className="star-map__session" cx={p.x} cy={p.y} r="1.6" />)}
          {status==='ongoing'&&arc.endsInYear&&<><circle className="star-map__head-glow" cx={arc.head.x} cy={arc.head.y} r="5" filter={`url(#sky-soft-${id})`} /><circle className="star-map__head" cx={arc.head.x} cy={arc.head.y} r="2.2" /></>}
        </g>
      })}
      {stars.map(star=><g key={star.trace.id} className="star-map__star" role="button" tabIndex={0} aria-label={star.trace.memory} onClick={()=>onSelect(star.trace)} onKeyDown={e=>handleKey(e,star.trace)}>
        <title>{star.trace.memory} · {star.trace.occurredAt.toLocaleDateString(uiLocale())}</title>
        <circle className="star-map__star-hit" cx={star.x} cy={star.y} r="12" />
        <circle className="star-map__star-glow" cx={star.x} cy={star.y} r={star.size*2} filter={`url(#sky-soft-${id})`} />
        <circle className="star-map__star-core" cx={star.x} cy={star.y} r={star.size*.72} />
      </g>)}
    </svg>
    {count===0&&<p className="star-map__empty">{translate("暂无记录")}</p>}
    <figcaption className="star-map__legend"><span><i className="star-map__legend-star" />{translate("单日记录")}</span><span><i className="star-map__legend-arc" />{translate("持续记录")}</span></figcaption>
  </figure>
}
