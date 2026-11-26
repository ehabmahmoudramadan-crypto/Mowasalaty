import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { useApi } from '../../lib/hooks'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import MapView from '../../components/MapView'

export default function PreTrip() {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const toast = useToast()
  const { data } = useApi('/driver/me')
  const [ok, setOk] = useState({ c1: false, c2: false, c3: false })
  const [busy, setBusy] = useState(false)
  if (!data) return <p className="mut">{t('common.loading')}</p>

  const start = async () => {
    setBusy(true)
    try { await api.post('/driver/run/start', {}); nav('/driver/trip') }
    catch (e) { if (/already/i.test(e.message)) nav('/driver/trip'); else { toast(e.message); setBusy(false) } }
  }
  return (
    <>
      <h1>{t('driver.readyTitle')}</h1>
      <p className="mut">{data.vehicle.code} · {data.vehicle['name_' + lang]}</p>
      <MapView stations={data.stations} />
      <h2>{t('driver.checks')}</h2>
      <div className="card" style={{ marginTop: 0, padding: '4px 16px' }}>
        {['c1', 'c2', 'c3'].map((k) => (
          <label className="row" key={k} style={{ cursor: 'pointer' }}>
            <b>{t(`driver.${k}`)}</b>
            <input type="checkbox" checked={ok[k]} onChange={(e) => setOk({ ...ok, [k]: e.target.checked })} />
          </label>
        ))}
      </div>
      <Button onClick={start} disabled={busy || !Object.values(ok).every(Boolean)}>{t('driver.start')}</Button>
    </>
  )
}
