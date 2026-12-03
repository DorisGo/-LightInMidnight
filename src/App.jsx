import { useSyncExternalStore } from 'react'
import { getLanguage, subscribeLanguage } from './lib/i18n'
import { Routes, Route, useLocation } from 'react-router-dom'
import { DemoBanner } from './components/settings/DemoDataSection'
import Home from './pages/Home'
import TodayPage from './pages/TodayPage'
import TimelinePage from './pages/TimelinePage'
import EditTracePage from './pages/EditTracePage'
import SettingsPage from './pages/SettingsPage'
import AnnualPage from './pages/AnnualPage'
import ThemeLabPage from './lab/ThemeLabPage'
import QuickAddLab from './lab/QuickAddLab'
import HomeLab from './lab/HomeLab'

export default function App() {
  useSyncExternalStore(subscribeLanguage, getLanguage)
  const location = useLocation()

  // The design lab needs the full window, outside the phone-width shell.
  if (location.pathname === '/lab') return <ThemeLabPage />
  if (location.pathname === '/lab/add') return <QuickAddLab />
  if (location.pathname === '/lab/home') return <HomeLab />

  return (
    <div className="app-shell">
      <DemoBanner />
      <div className="page-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/trace/:id/edit" element={<EditTracePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/annual" element={<AnnualPage />} />
        </Routes>
      </div>
    </div>
  )
}
