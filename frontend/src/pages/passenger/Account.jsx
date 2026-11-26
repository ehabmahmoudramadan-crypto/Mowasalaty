import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { auth, useAuth } from '../../lib/store'
import Button from '../../components/ui/Button'

export default function Account() {
  const { t, lang, setLang } = useI18n()
  const { user } = useAuth()
  const nav = useNavigate()
  const isDark = () => (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
  const toggleTheme = () => {
    const next = isDark() ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    localStorage.setItem('mw_theme', next)
    nav('/app/account', { replace: true })
  }
  return (
    <>
      <h1>{user.name}</h1>
      <p className="mut" dir="ltr" style={{ textAlign: 'start' }}>{user.phone}</p>
      <div className="card" style={{ padding: '4px 16px' }}>
        <Link className="row" to="/app/card" style={{ textDecoration: 'none', color: 'inherit' }}><b>{t('account.card')}</b><span>{lang === 'ar' ? '‹' : '›'}</span></Link>
        <Link className="row" to="/app/notifications" style={{ textDecoration: 'none', color: 'inherit' }}><b>{t('account.notifications')}</b><span>{lang === 'ar' ? '‹' : '›'}</span></Link>
        <div className="row"><b>{t('account.language')}</b>
          <div className="seg"><button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button><button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>عربي</button></div>
        </div>
        <div className="row"><b>{t('account.dark')}</b>
          <div className="seg"><button className={isDark() ? 'on' : ''} onClick={toggleTheme}>{isDark() ? 'ON' : 'OFF'}</button></div>
        </div>
      </div>
      <Button variant="ghost" onClick={() => { auth.logout(); nav('/login', { replace: true }) }}>{t('account.logout')}</Button>
      <p className="mut" style={{ marginTop: 18 }}>{t('account.thesis')}</p>
    </>
  )
}
