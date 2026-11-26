import { Link, Navigate, useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { money, timeOnly } from '../../lib/format'
import Button from '../../components/ui/Button'

export default function PaymentDone() {
  const { state } = useLocation()
  const { t, lang } = useI18n()
  if (!state) return <Navigate to="/app" replace />
  return (
    <div className="ok">
      <div className="chk"><svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg></div>
      <h1>{t('done.title')}</h1>
      <p className="mut">{money(state.fare, lang)} · {state.vehicle}</p>
      <div className="card" style={{ textAlign: 'start' }}>
        <div className="row"><span>{t('done.ref')}</span><b>{state.ref}</b></div>
        <div className="row"><span>{t('done.time')}</span><b>{timeOnly(state.createdAt, lang)}</b></div>
        <div className="row"><span>{t('wallet.balance')}</span><b>{money(state.balance, lang)}</b></div>
      </div>
      <Button variant="ghost" onClick={() => window.print()}>{t('done.download')}</Button>
      <Link className="btn" to="/app">{t('done.home')}</Link>
    </div>
  )
}
