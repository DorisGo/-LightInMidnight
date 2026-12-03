import { translate } from '../../lib/i18n.js'
import { useNavigate, useLocation } from 'react-router-dom'
import './BottomNavigation.css'

function HomeIcon({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10 L11 3 L19 10" />
      <path d="M5 9 V19 H17 V9" />
      {active && <line x1="3" y1="19" x2="19" y2="19" />}
    </svg>
  )
}

function TimelineIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <line x1="4" y1="6" x2="18" y2="6" />
      <circle cx="7" cy="6" r="2" fill="currentColor" stroke="none" />
      <line x1="4" y1="11" x2="18" y2="11" />
      <circle cx="14" cy="11" r="2" fill="currentColor" stroke="none" />
      <line x1="4" y1="16" x2="18" y2="16" />
      <circle cx="10" cy="16" r="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="11" cy="11" r="3" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180
        const x1 = 11 + Math.cos(rad) * 5.5
        const y1 = 11 + Math.sin(rad) * 5.5
        const x2 = 11 + Math.cos(rad) * 9
        const y2 = 11 + Math.sin(rad) * 9
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />
      })}
    </svg>
  )
}

export default function BottomNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const isTimeline = ['/timeline', '/annual'].includes(location.pathname)
  const isSettings = location.pathname === '/settings'

  return (
    <nav className="bottom-nav" aria-label={translate("主导航")}>
      <button
        className={`nav-item ${isHome ? 'active' : ''}`}
        onClick={() => navigate('/')}
        aria-current={isHome ? 'page' : undefined} aria-label={translate("首页")}
      >
        <HomeIcon active={isHome} />
        <span>{translate("首页")}</span>
      </button>
      <button
        className={`nav-item ${isTimeline ? 'active' : ''}`}
        onClick={() => navigate('/timeline')}
        aria-current={isTimeline ? 'page' : undefined} aria-label={translate("回看")}
      >
        <TimelineIcon />
        <span>{translate("回看")}</span>
      </button>
      <button
        className={`nav-item ${isSettings ? 'active' : ''}`}
        onClick={() => navigate('/settings')}
        aria-current={isSettings ? 'page' : undefined} aria-label={translate("设置")}
      >
        <SettingsIcon />
        <span>{translate("设置")}</span>
      </button>
    </nav>
  )
}
