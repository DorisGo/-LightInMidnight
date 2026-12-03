import { translate } from '../../lib/i18n.js'
import { useNavigate } from 'react-router-dom'
import { useTraces } from '../../context/TraceContext'
import './DemoData.css'

export function DemoBanner() {
  const { isDemo, setDemoMode } = useTraces()
  const navigate = useNavigate()
  if (!isDemo) return null
  return <aside className="demo-banner" aria-label={translate("演示模式")}>
    <span>{translate("示例数据")}</span>
    <button onClick={() => { setDemoMode(false); navigate('/annual') }}>{translate("退出演示")}</button>
  </aside>
}

export default function DemoDataSection() {
  const { isDemo, setDemoMode, regenerateDemo } = useTraces()
  const navigate = useNavigate()
  return <section className="demo-settings">
    <h2>{translate("示例数据")}</h2>
    <p>{translate("使用独立的示例记录查看页面。你的记录不受影响。")}</p>
    <div>
      <button onClick={() => { setDemoMode(true); navigate('/annual') }}>{isDemo ? translate("查看示例") : translate("进入演示模式")}</button>
      {isDemo && <button onClick={regenerateDemo}>{translate("重新生成日期")}</button>}
    </div>
  </section>
}
