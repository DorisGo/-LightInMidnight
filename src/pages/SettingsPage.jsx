import LanguageSection from '../components/settings/LanguageSection'
import DemoDataSection from '../components/settings/DemoDataSection'
import BottomNavigation from '../components/home/BottomNavigation'
import SettingsHeader from '../components/settings/SettingsHeader'
import ShapePreferencesSection from '../components/settings/ShapePreferencesSection'
import AppearanceSection from '../components/settings/AppearanceSection'
import './SettingsPage.css'

export default function SettingsPage() {
  return (
    <div className="settings-page">
      <SettingsHeader />
      <div className="settings-page__content">
        <LanguageSection />
        <DemoDataSection />
        <AppearanceSection />
        <ShapePreferencesSection />
      </div>
      <BottomNavigation />
    </div>
  )
}
