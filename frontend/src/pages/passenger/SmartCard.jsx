import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { useApi } from '../../lib/hooks'
import { money } from '../../lib/format'
import Button from '../../components/ui/Button'

export default function SmartCard() {
  const { t, lang } = useI18n()
  const { data, reload, error } = useApi('/card')
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const frozen = !!data.frozen
  return (
    <>
      <Link className="back" to="/app/account" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('card.title')}</h1>
      <div className={`wc ${frozen ? 'frozen' : ''}`}>
        <p className="mut">MOWASALATY</p>
        <div className="big" style={{ fontSize: 26, letterSpacing: 3 }} dir="ltr">•••• •••• •••• {data.last4}</div>
        <p className="mut">{t('wallet.balance')}: {money(data.balance, lang)}</p>
      </div>
      <p style={{ marginTop: 14 }}><span className="tag">{frozen ? t('card.frozen') : t('card.active')}</span></p>
      <p className="mut" style={{ marginTop: 10 }}>{t('card.hint')}</p>
      <Button variant="ghost" onClick={() => api.post('/card/freeze', {}).then(reload)}>{frozen ? t('card.unfreeze') : t('card.freeze')}</Button>
    </>
  )
}
