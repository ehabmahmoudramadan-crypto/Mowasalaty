import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money, shortDate } from '../../lib/format'
import StatCard from '../../components/StatCard'
import Chart from '../../components/Chart'
import DataTable from '../../components/DataTable'
import Button from '../../components/ui/Button'

export default function Reports() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/admin/reports')
  if (!data) return <p className="mut">{error || t('common.loading')}</p>

  const exportCsv = () => {
    const csv = ['date,trips,revenue', ...data.days.map((d) => `${new Date(d.day).toISOString().slice(0, 10)},${d.trips},${d.revenue}`)].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'mowasalaty-report.csv'
    a.click()
  }
  const cols = [
    { key: 'code', label: t('admin.route') },
    { key: 'name', label: t('admin.name'), render: (r) => r['name_' + lang] },
    { key: 'trips', label: t('admin.trips') },
    { key: 'revenue', label: t('admin.revenue'), render: (r) => money(r.revenue, lang) },
  ]
  return (
    <>
      <h1>{t('admin.nav.reports')}</h1>
      <p className="mut">{t('admin.last7')}</p>
      <div className="stats">
        <StatCard label={t('admin.trips')} value={data.totals.trips} />
        <StatCard label={t('admin.revenue')} value={money(data.totals.revenue, lang)} />
      </div>
      <div className="two">
        <div className="card"><h2 style={{ marginTop: 0 }}>{t('admin.revByDay')}</h2><Chart data={data.days.map((d) => ({ label: shortDate(d.day, lang), value: Math.round(d.revenue) }))} /></div>
        <div className="card"><h2 style={{ marginTop: 0 }}>{t('admin.revByRoute')}</h2><Chart type="donut" data={data.routes.map((r) => ({ label: `${t('home.route')} ${r.code}`, value: r.revenue }))} fmt={(v) => money(v, lang)} /></div>
      </div>
      <div className="card"><DataTable columns={cols} rows={data.routes} /></div>
      <Button variant="ghost" onClick={exportCsv} style={{ maxWidth: 220 }}>{t('admin.exportCsv')}</Button>
    </>
  )
}
