import { Link, useSearchParams } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import MapView from '../../components/MapView'

export default function TrackBus() {
  const { t, lang } = useI18n()
  const [q] = useSearchParams()
  const sid = Number(q.get('station'))
  const routes = useApi('/routes')
  const live = useApi('/live', { poll: 3000 })
  const eta = useApi(sid ? `/live/eta?stationId=${sid}` : null, { poll: 3000 })
  const route = routes.data?.find((r) => r.stations.some((s) => s.id === sid))
  if (!route) return <p className="mut">{routes.error || t('common.loading')}</p>
  const buses = (live.data || []).filter((v) => v.routeId === route.id && v.status === 'active')
  const stop = route.stations.find((s) => s.id === sid)
  return (
    <>
      <Link className="back" to="/app" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('track.title')}</h1>
      <p className="mut">{t('track.yourStop')}: {stop['name_' + lang]}</p>
      <MapView stations={route.stations} buses={buses} youId={sid} />
      <h2>{t('track.upcoming')}</h2>
      <div className="card" style={{ marginTop: 0, padding: '4px 16px' }}>
        {(eta.data || []).map((b) => {
          const v = buses.find((x) => x.id === b.vehicleId)
          return (
            <div className="row" key={b.vehicleId}>
              <div><b>{b.code}</b><p className="mut">{v ? `${v.occupancy}% · ${t('track.full')}` : ''}</p></div>
              <span className="pos">{b.minutes <= 1 ? t('common.now') : `${b.minutes} ${t('common.min')}`}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}
