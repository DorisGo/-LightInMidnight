import { useSyncExternalStore } from 'react'
import { getLanguage, setLanguage, subscribeLanguage, translate } from '../../lib/i18n'
import './AppearanceSection.css'

export default function LanguageSection() {
  const language = useSyncExternalStore(subscribeLanguage, getLanguage)
  return <section className="appearance">
    <h2 className="appearance__title">{translate('语言')}</h2>
    <div className="appearance__segmented language-options" role="radiogroup" aria-label={translate('界面语言')}>
      <button type="button" role="radio" lang="zh-CN" className={`appearance__segment ${language === 'zh' ? 'active' : ''}`} aria-checked={language === 'zh'} onClick={() => setLanguage('zh')}>中文</button>
      <button type="button" role="radio" lang="en" className={`appearance__segment ${language === 'en' ? 'active' : ''}`} aria-checked={language === 'en'} onClick={() => setLanguage('en')}>English</button>
    </div>
  </section>
}
