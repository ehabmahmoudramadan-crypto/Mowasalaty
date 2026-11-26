import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n'
import { auth, useAuth } from '../lib/store'

const ITEMS = [['', 'overview'], ['passengers', 'passengers'], ['drivers', 'drivers'], ['vehicles', 'vehicles'], ['routes', 'routes'], ['schedules', 'schedules'], ['live', 'live'], ['payments', 'payments'], ['reports', 'reports']]

export default function AdminLayout() {
  const { t, lang, setLang } = useI18n()
  const { user } = useAuth()
  const nav = useNavigate()
  return (
    <div className="admin">
      <aside className="side">
        <div className="brand">MOWASALATY</div>
        {ITEMS.map(([p, k]) => (
          <NavLink key={k} end={p === ''} to={p ? `/admin/${p}` : '/admin'} className={({ isActive }) => (isActive ? 'on' : '')}>{t(`admin.nav.${k}`)}</NavLink>
        ))}
      </aside>
      <div style={{ minWidth: 0 }}>
        <div className="topbar">
          <span className="mut">{user.name}</span>
          <div className="seg"><button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button><button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>عربي</button></div>
          <button className="btn ghost" onClick={() => { auth.logout(); nav('/login', { replace: true }) }}>{t('account.logout')}</button>
        </div>
        <main className="main"><Outlet /></main>
      </div>
    </div>
  )
}
