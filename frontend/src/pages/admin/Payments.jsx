import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money, shortDate, timeOnly } from '../../lib/format'
import StatCard from '../../components/StatCard'
import DataTable from '../../components/DataTable'

export default function Payments() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/admin/payments', { poll: 8000 })
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const cols = [
    { key: 'created_at', label: t('admin.date'), render: (x) => `${shortDate(x.created_at, lang)} ${timeOnly(x.created_at, lang)}` },
    { key: 'name', label: t('admin.name') },
    { key: 'type', label: t('admin.type'), render: (x) => <span className={`tag ${x.type === 'fare' ? '' : 'warn'}`}>{x.type === 'fare' ? t('wallet.fareL') : t('wallet.topL')}</span> },
    { key: 'amount', label: t('admin.amount'), render: (x) => money(x.amount, lang) },
    { key: 'ref', label: t('admin.ref') },
  ]
  return (
    <>
      <h1>{t('admin.nav.payments')}</h1>
      <div className="stats">
        <StatCard label={t('admin.fares')} value={money(data.today.fares.s, lang)} hint={`${data.today.fares.c} ${t('trips.count')}`} />
        <StatCard label={t('admin.topups')} value={money(data.today.topups.s, lang)} hint={`${data.today.topups.c}`} />
      </div>
      <div className="card"><h2 style={{ marginTop: 0 }}>{t('admin.ledger')}</h2><DataTable columns={cols} rows={data.ledger} /></div>
    </>
  )
}
