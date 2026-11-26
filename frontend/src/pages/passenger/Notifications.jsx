import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { useApi } from '../../lib/hooks'
import { shortDate, timeOnly } from '../../lib/format'

export default function Notifications() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/notifications')
  useEffect(() => { api.post('/notifications/read', {}).catch(() => {}) }, [])
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  return (
    <>
      <Link className="back" to="/app/account" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('account.notifications')}</h1>
      <div className="card" style={{ padding: '4px 16px' }}>
        {data.length === 0 && <p className="mut" style={{ padding: '14px 0' }}>{t('notif.empty')}</p>}
        {data.map((n) => (
          <div className="row" key={n.id} style={{ alignItems: 'flex-start' }}>
            <div><b>{n.title}</b><p className="mut">{n.body}</p></div>
            <span className="mut">{shortDate(n.created_at, lang)} {timeOnly(n.created_at, lang)}</span>
          </div>
        ))}
      </div>
    </>
  )
}
