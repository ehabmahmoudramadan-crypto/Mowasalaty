import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { money, shortDate, timeOnly } from '../../lib/format'

export default function Trips() {
  const { t, lang } = useI18n()
  const { data, error } = useApi('/trips')
  if (!data) return <p className="mut">{error || t('common.loading')}</p>
  return (
    <>
      <h1>{t('nav.trips')}</h1>
      <div className="card">
        <p className="mut">{t('trips.spent')}</p>
        <div className="big" style={{ fontSize: 30 }}>{money(data.reduce((s, x) => s + x.fare, 0), lang)}</div>
        <p className="mut">{data.length} {t('trips.count')}</p>
      </div>
      <div className="card" style={{ padding: '4px 16px' }}>
        {data.length === 0 && <p className="mut" style={{ padding: '14px 0' }}>{t('trips.empty')}</p>}
        {data.map((x) => (
          <div className="row" key={x.id}>
            <div><b>{t('home.route')} {x.route_code} · {x.vehicle_code}</b><p className="mut">{x['name_' + lang]}</p><p className="mut">{shortDate(x.created_at, lang)} · {timeOnly(x.created_at, lang)}</p></div>
            <span>{money(x.fare, lang)}</span>
          </div>
        ))}
      </div>
    </>
  )
}
