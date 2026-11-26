import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { money } from '../../lib/format'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

export default function TopUp() {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const toast = useToast()
  const [amount, setAmount] = useState(100)
  const [method, setMethod] = useState('card')
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    setBusy(true)
    try { await api.post('/wallet/topup', { amount }); toast(t('wallet.topped')); nav('/app/wallet') }
    catch (e) { toast(e.message); setBusy(false) }
  }
  return (
    <>
      <Link className="back" to="/app/wallet" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('topup.title')}</h1>
      <div className="big" style={{ margin: '12px 0' }}>{money(amount, lang)}</div>
      <div className="chips">
        {[50, 100, 200, 500].map((a) => <button key={a} className={`chip ${a === amount ? 'on' : ''}`} onClick={() => setAmount(a)}>{a}</button>)}
      </div>
      <h2>{t('topup.method')}</h2>
      <div className="card" style={{ marginTop: 0, padding: '4px 16px' }}>
        {['card', 'fawry', 'mobile'].map((m) => (
          <label className="row" key={m} style={{ cursor: 'pointer' }}>
            <b>{t(`topup.${m}`)}</b>
            <input type="radio" name="m" checked={method === m} onChange={() => setMethod(m)} />
          </label>
        ))}
      </div>
      <Button onClick={confirm} disabled={busy}>{t('topup.confirm')} {money(amount, lang)}</Button>
    </>
  )
}
