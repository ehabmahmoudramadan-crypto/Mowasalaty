import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import DataTable from '../../components/DataTable'

export default function Vehicles() {
  const { t } = useI18n()
  const { data, error } = useApi('/admin/vehicles', { poll: 5000 })
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const cols = [
    { key: 'code', label: t('admin.vehicle') },
    { key: 'plate', label: t('admin.plate') },
    { key: 'route_code', label: t('admin.route') },
    { key: 'driver_name', label: t('admin.driver'), render: (v) => v.driver_name || '—' },
    { key: 'capacity', label: t('admin.capacity') },
    { key: 'occupancy', label: t('admin.occupancy'), render: (v) => <div className="meter"><i style={{ width: `${v.occupancy}%` }} /></div> },
    { key: 'trips_today', label: t('admin.tripsToday') },
    { key: 'status', label: t('admin.status'), render: (v) => <span className={`tag ${v.status === 'active' ? '' : 'warn'}`}>{v.status === 'active' ? t('admin.active') : t('admin.maintenance')}</span> },
  ]
  return (
    <>
      <h1>{t('admin.nav.vehicles')}</h1>
      <div className="card"><DataTable columns={cols} rows={data} /></div>
    </>
  )
}
