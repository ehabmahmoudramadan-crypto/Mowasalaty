import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money, shortDate } from '../../lib/format'

export default function Wallet() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/wallet')
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  return (
    <>
      <h1>{t('nav.wallet')}</h1>
      <div className="wc"><p className="mut">{t('wallet.balance')}</p><div className="big">{money(data.balance, lang)}</div></div>
      <Link className="btn" to="/app/topup">{t('wallet.topUp')}</Link>
      <Link className="btn ghost" to="/app/scan">{t('home.scanPay')}</Link>
      <h2>{t('wallet.recent')}</h2>
      <div className="card" style={{ marginTop: 0, padding: '4px 16px' }}>
        {data.transactions.length === 0 && <p className="mut" style={{ padding: '14px 0' }}>{t('wallet.empty')}</p>}
        {data.transactions.slice(0, 10).map((x) => (
          <div className="row" key={x.id}>
            <div><b>{x.type === 'topup' ? t('wallet.topL') : t('wallet.fareL')}</b><p className="mut">{shortDate(x.created_at, lang)} · {x.ref}</p></div>
            <span className={x.type === 'topup' ? 'pos' : ''}>{x.type === 'topup' ? '+' : '−'}{money(x.amount, lang)}</span>
          </div>
        ))}
      </div>
    </>
  )
}
