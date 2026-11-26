import { Outlet, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n'
import { auth } from '../lib/store'

export default function DriverLayout() {
  const { t } = useI18n()
  const nav = useNavigate()
  return (
    <div className="shell">
      <div className="topbar" style={{ justifyContent: 'space-between' }}>
        <b>MOWASALATY</b>
        <button className="btn ghost" onClick={() => { auth.logout(); nav('/driver/login', { replace: true }) }}>{t('account.logout')}</button>
      </div>
      <main className="page"><Outlet /></main>
    </div>
  )
}
