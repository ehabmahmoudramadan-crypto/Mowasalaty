import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

// Demo screen: any 6 digits are accepted (no SMS provider in the graduation project).
export default function VerifyOtp() {
  const nav = useNavigate()
  const { t } = useI18n()
  const [code, setCode] = useState('')
  return (
    <div className="shell">
      <form className="page center" onSubmit={(e) => { e.preventDefault(); nav('/app', { replace: true }) }}>
        <h1>{t('auth.verifyTitle')}</h1>
        <p className="mut">{t('auth.verifyText')}</p>
        <Input label="OTP" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} style={{ letterSpacing: 8, textAlign: 'center', fontSize: 22 }} />
        <Button disabled={code.length !== 6} style={{ marginTop: 20 }}>{t('auth.verify')}</Button>
      </form>
    </div>
  )
}
