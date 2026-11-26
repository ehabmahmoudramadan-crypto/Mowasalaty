import { Link, useSearchParams } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money } from '../../lib/format'
import MapView from '../../components/MapView'

export default function RouteStations() {
  const { t, lang } = useI18n()
  const [q] = useSearchParams()
  const routes = useApi('/routes')
  const live = useApi('/live', { poll: 3000 })
  const route = routes.data?.find((r) => r.id === Number(q.get('route'))) || routes.data?.[0]
  if (!route) return <p className="mut">{routes.error || t('common.loading')}</p>
  const buses = (live.data || []).filter((v) => v.routeId === route.id && v.status === 'active')
  return (
    <>
      <Link className="back" to="/app" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('home.route')} {route.code}</h1>
      <p className="mut">{route['name_' + lang]} · {t('common.fare')} {money(route.fare, lang)}</p>
      <MapView stations={route.stations} buses={buses} youId={route.stations[2]?.id} />
      <h2>{t('stations.title')}</h2>
      <div className="card" style={{ marginTop: 0 }}>
        {route.stations.map((s, i) => (
          <div className={`stop ${i === 2 ? 'me' : ''}`} key={s.id}>
            <span className="dot" />
            <b style={{ fontWeight: 600 }}>{s['name_' + lang]}</b>
            {i === 2 && <span className="tag" style={{ marginInlineStart: 'auto' }}>{t('track.yourStop')}</span>}
          </div>
        ))}
      </div>
    </>
  )
}
