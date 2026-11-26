import { useState } from 'react'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money } from '../../lib/format'
import MapView from '../../components/MapView'

export default function AdminRoutes() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/routes')
  const live = useApi('/live', { poll: 3000 })
  const [i, setI] = useState(0)
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  const r = data[i]
  const buses = (live.data || []).filter((v) => v.routeId === r.id && v.status === 'active')
  return (
    <>
      <h1>{t('admin.nav.routes')}</h1>
      <div className="chips" style={{ maxWidth: 420 }}>
        {data.map((x, k) => <button key={x.id} className={`chip ${k === i ? 'on' : ''}`} onClick={() => setI(k)}>{x.code}</button>)}
      </div>
      <div className="two">
        <div className="card"><h2 style={{ marginTop: 0 }}>{r['name_' + lang]}</h2><p className="mut">{t('admin.fare')}: {money(r.fare, lang)}</p><MapView stations={r.stations} buses={buses} /></div>
        <div className="card"><h2 style={{ marginTop: 0 }}>{t('admin.stations')}</h2>
          {r.stations.map((s) => <div className="stop" key={s.id}><span className="dot" /><b style={{ fontWeight: 600 }}>{s['name_' + lang]}</b></div>)}
        </div>
      </div>
    </>
  )
}
