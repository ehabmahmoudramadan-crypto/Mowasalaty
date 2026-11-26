import { useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import Button from '../../components/ui/Button'

export default function Onboarding() {
  const nav = useNavigate()
  const { t, lang, setLang } = useI18n()
  const start = () => { localStorage.setItem('mw_seen', '1'); nav('/login') }
  return (
    <div className="shell">
      <div className="page center">
        <div className="seg" style={{ alignSelf: 'flex-end' }}>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
          <button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>عربي</button>
        </div>
        <div className="logo" style={{ marginTop: 40 }}>M</div>
        <h1 style={{ fontSize: 34 }}>{t('auth.welcomeTitle')}</h1>
        <p className="mut" style={{ fontSize: 16 }}>{t('auth.welcomeText')}</p>
        <Button onClick={start} style={{ marginTop: 32 }}>{t('auth.getStarted')}</Button>
      </div>
    </div>
  )
}
