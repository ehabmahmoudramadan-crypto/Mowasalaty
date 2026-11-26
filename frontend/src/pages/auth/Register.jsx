import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { auth } from '../../lib/store'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Register() {
  const nav = useNavigate()
  const { t } = useI18n()
  const [f, setF] = useState({ name: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const { token, user } = await api.post('/auth/register', f)
      auth.set({ token, user })
      nav('/verify', { replace: true })
    } catch (err) { setError(err.message) }
    setBusy(false)
  }
  return (
    <div className="shell">
      <form className="page center" onSubmit={submit}>
        <h1>{t('auth.createTitle')}</h1>
        <Input label={t('auth.fullName')} value={f.name} onChange={set('name')} required />
        <Input label={t('auth.phone')} inputMode="numeric" value={f.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" required />
        <Input label={t('auth.password')} type="password" value={f.password} onChange={set('password')} minLength={6} required />
        {error && <p className="err" role="alert">{error}</p>}
        <Button disabled={busy} style={{ marginTop: 20 }}>{t('auth.createAccount')}</Button>
        <p className="mut" style={{ marginTop: 16, textAlign: 'center' }}>{t('auth.haveAccount')} <Link to="/login">{t('auth.signIn')}</Link></p>
      </form>
    </div>
  )
}
