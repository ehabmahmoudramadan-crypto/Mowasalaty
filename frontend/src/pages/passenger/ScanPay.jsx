import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { useApi } from '../../lib/hooks'
import { useAuth } from '../../lib/store'
import { money } from '../../lib/format'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

export default function ScanPay() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const routes = useApi('/routes')
  const live = useApi('/live')
  const [vid, setVid] = useState(null)
  const [token, setToken] = useState(null)
  const [busy, setBusy] = useState(false)
  if (!routes.data || !live.data) return <p className="mut">{t('common.loading')}</p>

  const buses = live.data.filter((v) => v.status === 'active')
  const id = vid ?? buses[0]?.id
  const bus = buses.find((b) => b.id === id)
  const route = routes.data.find((r) => r.id === bus?.routeId)

  // Generate QR token when bus selected
  useEffect(() => {
    if (id) {
      api.post('/qr/token', { vehicleId: id }).then((res) => {
        // Calculate expiresIn in seconds
        const expiresIn = Math.max(0, Math.ceil((res.expiresAt - Date.now()) / 1000))
        setToken({ ...res, expiresIn })
      }).catch((e) => {
        toast(e.message || 'Failed to generate QR token')
        setBusy(false)
      })
    }
  }, [id])

  const pay = async () => {
    if (!token) return toast('No QR token available')
    setBusy(true)
    try {
      const res = await api.post('/qr/validate', { token: token.ref })
      nav('/app/done', { state: { ref: res.ref, fare: res.fare, vehicle: res.vehicleCode } })
    } catch (e) { toast(e.message || 'Payment failed'); setBusy(false) }
  }
  return (
    <>
      <Link className="back" to="/app" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('home.scanPay')}</h1>
      <p className="mut">{t('scan.hint')}</p>
      <div className="card" style={{ textAlign: 'center', marginBottom: 16 }}>
        {token ? (
          <div>
            <div className="qr" style={{ fontSize: 24, margin: '16px 0' }}>🎫 {token.ref}</div>
            <p className="mut" style={{ fontSize: 12, color: 'var(--mut)' }}>{t('scan.yourCode')}</p>
            <p className="mut" style={{ fontSize: 12, color: 'var(--mut)' }}>{t('scan.expiresIn')} {token.expiresIn} {t('common.seconds')}</p>
          </div>
        ) : (
          <p className="mut" style={{ color: 'var(--mut)' }}>Generating QR code...</p>
        )}
      </div>
      <h2>{t('scan.pickBus')}</h2>
      <div className="chips" style={{ marginTop: 0 }}>
        {buses.map((b) => <button key={b.id} className={`chip ${b.id === id ? 'on' : ''}`} onClick={() => setVid(b.id)}>{b.code}</button>)}
      </div>
      {route && <div className="row" style={{ marginTop: 8, fontSize: 14 }}><span>{t('common.fare')} · {route.code}</span><b>{money(route.fare, lang)}</b></div>}
      <Button onClick={pay} disabled={busy || !token}>{t('common.pay')} {route ? money(route.fare, lang) : ''}</Button>
    </>
  )
}
