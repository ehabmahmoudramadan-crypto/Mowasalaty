import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { useAuth } from '../../lib/store'
import MapView from '../../components/MapView'
import { Icon } from '../../components/ui/TabBar'

export default function Home() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const routes = useApi('/routes')
  const live = useApi('/live', { poll: 3000 })
  const [ri, setRi] = useState(0)
  const route = routes.data?.[ri]
  const you = route?.stations[2]
  const eta = useApi(you ? `/live/eta?stationId=${you.id}` : null, { poll: 3000 })
  if (!route) return <p className="mut">{routes.error || t('common.loading')}</p>

  const buses = (live.data || []).filter((v) => v.routeId === route.id && v.status === 'active')
  const best = eta.data?.[0]
  return (
    <>
      <h1>{t('home.greeting')}, {user.name.split(' ')[0]}</h1>
      <p className="mut">{t('home.subtitle')}</p>
      <div className="chips">
        {routes.data.map((r, i) => <button key={r.id} className={`chip ${i === ri ? 'on' : ''}`} onClick={() => setRi(i)}>{r.code}</button>)}
      </div>
      <div className="card">
        <span className="tag">{best ? best.code : '—'} · {t('home.route')} {route.code}</span>
        <div className="big">{best ? (best.minutes <= 1 ? t('common.now') : best.minutes) : '–'} <small>{best && best.minutes > 1 ? t('common.min') : ''}</small></div>
        <p className="mut">{route['name_' + lang]}</p>
        <MapView stations={route.stations} buses={buses} youId={you.id} />
        <Link className="btn" style={{ marginTop: 0 }} to={`/app/track?station=${you.id}`}>{t('home.trackBus')}</Link>
        <Link className="btn ghost" to={`/app/stations?route=${route.id}`}>{t('home.viewRoute')}</Link>
      </div>
      <div className="grid2">
        <Link className="tile" to="/app/scan"><Icon name="qr" />{t('home.scanPay')}</Link>
        <Link className="tile" to="/app/topup"><Icon name="wallet" />{t('home.topUp')}</Link>
      </div>
    </>
  )
}
