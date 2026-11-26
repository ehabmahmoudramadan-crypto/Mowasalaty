import { useState } from 'react'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import MapView from '../../components/MapView'
import DataTable from '../../components/DataTable'

export default function LiveFleet() {
  const { t, lang } = useI18n()
  const routes = useApi('/routes')
  const live = useApi('/live', { poll: 3000 })
  const [i, setI] = useState(0)
  if (!routes.data || !live.data) return <p className="mut">{routes.error || t('common.loading')}</p>
  const r = routes.data[i]
  const buses = live.data.filter((v) => v.routeId === r.id)
  const cols = [
    { key: 'code', label: t('admin.vehicle') },
    { key: 'status', label: t('admin.status'), render: (v) => <span className={`tag ${v.status === 'active' ? '' : 'warn'}`}>{v.status === 'active' ? t('admin.active') : t('admin.maintenance')}</span> },
    { key: 'occupancy', label: t('admin.occupancy'), render: (v) => <div className="meter"><i style={{ width: `${v.occupancy}%` }} /></div> },
    { key: 'passengers', label: `${t('driver.onboard')}`, render: (v) => `${v.passengers} / ${v.capacity}` },
  ]
  return (
    <>
      <h1>{t('admin.nav.live')}</h1>
      <div className="chips" style={{ maxWidth: 420 }}>
        {routes.data.map((x, k) => <button key={x.id} className={`chip ${k === i ? 'on' : ''}`} onClick={() => setI(k)}>{x.code}</button>)}
      </div>
      <div className="two">
        <div className="card"><p className="mut">{r['name_' + lang]}</p><MapView stations={r.stations} buses={buses.filter((v) => v.status === 'active')} /></div>
        <div className="card"><DataTable columns={cols} rows={buses} /></div>
      </div>
    </>
  )
}
