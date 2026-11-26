import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { auth } from '../../lib/store'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function DriverLogin() {
  const nav = useNavigate()
  const { t } = useI18n()
  const [f, setF] = useState({ phone: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const { token, user } = await api.post('/auth/login', f)
      if (user.role !== 'driver') throw new Error(t('driver.wrongRole'))
      auth.set({ token, user })
      nav('/driver', { replace: true })
    } catch (err) { setError(err.message) }
    setBusy(false)
  }
  return (
    <div className="shell">
      <form className="page center" onSubmit={submit}>
        <div className="logo">M</div>
        <h1>{t('driver.title')}</h1>
        <p className="mut">{t('driver.subtitle')}</p>
        <Input label={t('auth.phone')} inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required />
        <Input label={t('auth.password')} type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        {error && <p className="err" role="alert">{error}</p>}
        <Button disabled={busy} style={{ marginTop: 20 }}>{t('driver.signIn')}</Button>
      </form>
    </div>
  )
}
