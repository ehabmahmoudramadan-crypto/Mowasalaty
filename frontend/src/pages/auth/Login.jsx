import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { auth } from '../../lib/store'
import { homeFor } from '../../lib/format'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Login() {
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
      auth.set({ token, user })
      nav(homeFor(user.role), { replace: true })
    } catch (err) { setError(err.message) }
    setBusy(false)
  }
  return (
    <div className="shell">
      <form className="page center" onSubmit={submit}>
        <div className="logo">M</div>
        <h1>{t('auth.signInTitle')}</h1>
        <Input label={t('auth.phone')} inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="01XXXXXXXXX" required />
        <Input label={t('auth.password')} type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        {error && <p className="err" role="alert">{error}</p>}
        <Button disabled={busy} style={{ marginTop: 20 }}>{t('auth.signIn')}</Button>
        <p className="mut" style={{ marginTop: 16, textAlign: 'center' }}>{t('auth.noAccount')} <Link to="/register">{t('auth.createAccount')}</Link></p>
      </form>
    </div>
  )
}
