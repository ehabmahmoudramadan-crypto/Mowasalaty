import { Navigate, useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { useApi } from '../../lib/hooks'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import MapView from '../../components/MapView'
import StatCard from '../../components/StatCard'

export default function TripInProgress() {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const toast = useToast()
  const me = useApi('/driver/me', { poll: 5000 })
  const live = useApi('/live', { poll: 3000 })
  if (!me.data) return <p className="mut">{t('common.loading')}</p>
  if (!me.data.run) return <Navigate to="/driver" replace />

  const bus = live.data?.find((x) => x.id === me.data.vehicle.id)
  const next = me.data.stations.find((s) => s.id === bus?.nextStationId)
  const end = () => api.post('/driver/run/end', {}).then((r) => nav('/driver/done', { state: r })).catch((e) => toast(e.message))
  return (
    <>
      <span className="tag">● {t('driver.inProgress')}</span>
      <div className="card">
        <p className="mut">{t('driver.next')}</p>
        <div className="big" style={{ fontSize: 28 }}>{next ? next['name_' + lang] : '—'}</div>
      </div>
      <MapView stations={me.data.stations} buses={bus ? [bus] : []} youId={next?.id} />
      <div className="stats">
        <StatCard label={t('driver.onboard')} value={`${bus?.passengers ?? 0} / ${bus?.capacity ?? 48}`} />
        <StatCard label={t('admin.occupancy')} value={`${bus?.occupancy ?? 0}%`} />
      </div>
      <Button onClick={end}>{t('driver.end')}</Button>
    </>
  )
}
