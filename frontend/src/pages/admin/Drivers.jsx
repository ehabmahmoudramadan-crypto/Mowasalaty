import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import DataTable from '../../components/DataTable'

export default function Drivers() {
  const { t } = useI18n()
  const { data, error } = useApi('/admin/drivers', { poll: 5000 })
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const cols = [
    { key: 'name', label: t('admin.name') },
    { key: 'phone', label: t('admin.phone') },
    { key: 'license', label: t('admin.license') },
    { key: 'vehicle_code', label: t('admin.vehicle') },
    { key: 'route_code', label: t('admin.route') },
    { key: 'runs_today', label: t('admin.runsToday') },
    { key: 'on_trip', label: t('admin.status'), render: (d) => <span className={`tag ${d.on_trip ? '' : 'warn'}`}>{d.on_trip ? t('admin.onTrip') : t('admin.idle')}</span> },
  ]
  return (
    <>
      <h1>{t('admin.nav.drivers')}</h1>
      <div className="card"><DataTable columns={cols} rows={data} /></div>
    </>
  )
}
