import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { auth } from '../../lib/store'
import { homeFor } from '../../lib/format'

export default function Splash() {
  const nav = useNavigate()
  const { t } = useI18n()
  useEffect(() => {
    const id = setTimeout(() => {
      const { token, user } = auth.get()
      nav(token && user ? homeFor(user.role) : localStorage.getItem('mw_seen') ? '/login' : '/onboarding', { replace: true })
    }, 1200)
    return () => clearTimeout(id)
  }, [nav])
  return (
    <div className="shell" style={{ background: 'var(--navy)', color: '#fff' }}>
      <div className="page center" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div className="logo">M</div>
        <h1>MOWASALATY</h1>
        <p style={{ fontSize: 22 }}>{t('app')}</p>
        <p className="mut" style={{ color: '#9DB2C4' }}>{t('auth.tagline')}</p>
      </div>
    </div>
  )
}
