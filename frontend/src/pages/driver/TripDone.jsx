import { Link, Navigate, useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { money } from '../../lib/format'

export default function TripDone() {
  const { state } = useLocation()
  const { t, lang } = useI18n()
  if (!state) return <Navigate to="/driver" replace />
  return (
    <div className="ok">
      <div className="chk"><svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg></div>
      <h1>{t('driver.doneTitle')}</h1>
      <div className="wc" style={{ textAlign: 'start' }}>
        <p className="mut">{t('driver.collected')}</p>
        <div className="big">{money(state.revenue, lang)}</div>
      </div>
      <div className="card" style={{ textAlign: 'start' }}>
        <div className="row"><span>{t('driver.passengers')}</span><b>{state.passengers}</b></div>
        <div className="row"><span>{t('driver.duration')}</span><b>{state.durationMin} {t('common.min')}</b></div>
      </div>
      <Link className="btn" to="/driver">{t('driver.back')}</Link>
    </div>
  )
}
