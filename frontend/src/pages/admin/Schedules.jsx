import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import DataTable from '../../components/DataTable'

export default function Schedules() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/schedules')
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const cols = [
    { key: 'departure', label: t('admin.departure') },
    { key: 'route_code', label: t('admin.route'), render: (s) => `${s.route_code} · ${s['name_' + lang]}` },
    { key: 'vehicle_code', label: t('admin.vehicle') },
    { key: 'status', label: t('admin.status'), render: (s) => <span className={`tag ${s.status === 'on_time' ? '' : 'warn'}`}>{s.status === 'on_time' ? t('admin.onTime') : t('admin.delayed')}</span> },
  ]
  return (
    <>
      <h1>{t('admin.nav.schedules')}</h1>
      <div className="card"><DataTable columns={cols} rows={data} /></div>
    </>
  )
}
