import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money } from '../../lib/format'
import StatCard from '../../components/StatCard'
import Chart from '../../components/Chart'
import DataTable from '../../components/DataTable'

export default function Overview() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/admin/overview', { poll: 5000 })
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const cols = [
    { key: 'code', label: t('admin.vehicle') },
    { key: 'status', label: t('admin.status'), render: (v) => <span className={`tag ${v.status === 'active' ? '' : 'warn'}`}>{v.status === 'active' ? t('admin.active') : t('admin.maintenance')}</span> },
    { key: 'occ', label: t('admin.occupancy'), render: (v) => <div className="meter"><i style={{ width: `${v.occupancy}%` }} /></div> },
    { key: 'passengers', label: t('admin.trips') },
  ]
  return (
    <>
      <h1>{t('admin.nav.overview')}</h1>
      <div className="stats">
        <StatCard label={t('admin.tripsToday')} value={data.tripsToday} />
        <StatCard label={t('admin.activeVehicles')} value={`${data.activeVehicles} / ${data.totalVehicles}`} />
        <StatCard label={t('admin.passengersTotal')} value={data.passengersTotal} />
        <StatCard label={t('admin.revenueToday')} value={money(data.revenueToday, lang)} />
        <StatCard label={t('admin.occupancy')} value={`${data.occupancyAvg}%`} />
      </div>
      <div className="two">
        <div className="card"><h2 style={{ marginTop: 0 }}>{t('admin.hourly')}</h2><Chart data={data.hourly.map((h) => ({ label: `${h.hour}:00`, value: h.count }))} /></div>
        <div className="card"><h2 style={{ marginTop: 0 }}>{t('admin.fleet')}</h2><DataTable columns={cols} rows={data.fleet} /></div>
      </div>
    </>
  )
}
