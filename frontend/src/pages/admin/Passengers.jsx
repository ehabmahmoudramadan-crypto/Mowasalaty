import { useState } from 'react'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money, shortDate } from '../../lib/format'
import DataTable from '../../components/DataTable'

export default function Passengers() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/admin/passengers')
  const [q, setQ] = useState('')
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const rows = data.filter((p) => (p.name + p.phone).toLowerCase().includes(q.toLowerCase()))
  const cols = [
    { key: 'name', label: t('admin.name') },
    { key: 'phone', label: t('admin.phone') },
    { key: 'card_last4', label: t('admin.card'), render: (p) => (p.card_last4 ? `•••• ${p.card_last4}` : '—') },
    { key: 'trips', label: t('admin.trips') },
    { key: 'balance', label: t('admin.balance'), render: (p) => money(p.balance, lang) },
    { key: 'last_trip', label: t('admin.lastTrip'), render: (p) => (p.last_trip ? shortDate(p.last_trip, lang) : '—') },
    { key: 'status', label: t('admin.status'), render: (p) => <span className="tag">{p.status === 'active' ? t('admin.active') : t('admin.suspended')}</span> },
  ]
  return (
    <>
      <h1>{t('admin.nav.passengers')}</h1>
      <input className="input search" placeholder={t('admin.search')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="card" style={{ marginTop: 0 }}><DataTable columns={cols} rows={rows} /></div>
    </>
  )
}
