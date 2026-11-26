import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money } from '../../lib/format'
import StatCard from '../../components/StatCard'

export default function DriverHome() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/driver/me', { poll: 5000 })
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const { vehicle: v, stats, run } = data
  return (
    <>
      <p className="mut">{t('driver.hi')}</p>
      <h1>{data.name}</h1>
      <div className="wc">
        <p className="mut">{t('driver.vehicle')} · {v.plate}</p>
        <div className="big">{v.code}</div>
        <p className="mut">{t('home.route')} {v.route_code} · {v['name_' + lang]}</p>
      </div>
      <div className="stats">
        <StatCard label={t('driver.passengers')} value={stats.passengers} />
        <StatCard label={t('driver.revenue')} value={money(stats.revenue, lang)} />
        <StatCard label={t('driver.runsToday')} value={stats.runsToday} />
      </div>
      {run
        ? <Link className="btn" to="/driver/trip">{t('driver.resume')}</Link>
        : <Link className="btn" to="/driver/pretrip">{t('driver.prepare')}</Link>}
    </>
  )
}
