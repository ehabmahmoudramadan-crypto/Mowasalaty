import { useI18n } from '../i18n'

// Draws a route (stations) and live buses on a simple SVG map from lat/lng.
export default function MapView({ stations = [], buses = [], youId }) {
  const { t, lang } = useI18n()
  const W = 360, H = 200, P = 24
  if (!stations.length) return <div className="map" style={{ height: 200 }} />
  const la = stations.map((s) => s.lat), lo = stations.map((s) => s.lng)
  const [minLa, maxLa, minLo, maxLo] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)]
  const pt = (lat, lng) => [P + ((lng - minLo) / (maxLo - minLo || 1)) * (W - 2 * P), H - P - ((lat - minLa) / (maxLa - minLa || 1)) * (H - 2 * P)]
  const line = stations.map((s) => pt(s.lat, s.lng).join(',')).join(' ')
  return (
    <div className="map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Route map">
        <polyline points={line} fill="none" stroke="#14A398" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".45" />
        {stations.map((s) => {
          const [x, y] = pt(s.lat, s.lng), you = s.id === youId
          return (
            <g key={s.id}>
              <circle cx={x} cy={y} r={you ? 8 : 5.5} style={{ fill: you ? '#F59E3B' : 'var(--card)', stroke: '#0E7F76', strokeWidth: 3 }} />
              <text x={x} y={y - 12} textAnchor="middle" fontSize="9" style={{ fill: 'var(--mut)' }}>{s['name_' + lang]}</text>
            </g>
          )
        })}
        {buses.map((b) => {
          const [x, y] = pt(b.lat, b.lng)
          return (
            <g key={b.id} style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform 3s linear' }}>
              <circle r="13" fill="#F59E3B" />
              <text y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0B2239">{b.code.slice(-3)}</text>
            </g>
          )
        })}
      </svg>
      <span className="pill">● {t('common.live')}</span>
    </div>
  )
}
