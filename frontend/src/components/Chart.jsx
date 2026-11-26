const COLORS = ['#14A398', '#0B2239', '#F59E3B', '#6C8EA4']

// data: [{ label, value }]; type: 'bar' | 'donut'
export default function Chart({ data = [], type = 'bar', height = 190, fmt = (v) => v }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  if (type === 'donut') {
    const total = data.reduce((s, d) => s + d.value, 0) || 1
    const C = 2 * Math.PI * 40
    let acc = 0
    return (
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <svg viewBox="0 0 100 100" width="150" height="150" role="img" aria-label="Share chart">
          {data.map((d, i) => {
            const len = (d.value / total) * C
            const el = <circle key={i} cx="50" cy="50" r="40" fill="none" stroke={COLORS[i % 4]} strokeWidth="16" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} transform="rotate(-90 50 50)" />
            acc += len
            return el
          })}
        </svg>
        <div>
          {data.map((d, i) => (
            <p key={i} className="mut"><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: COLORS[i % 4], marginInlineEnd: 8 }} />{d.label} · {fmt(d.value)}</p>
          ))}
        </div>
      </div>
    )
  }
  const W = 360, bw = W / Math.max(1, data.length)
  return (
    <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label="Bar chart" style={{ width: '100%' }}>
      {data.map((d, i) => {
        const h = (d.value / max) * (height - 46)
        return (
          <g key={i}>
            <rect x={i * bw + bw * 0.15} y={height - 26 - h} width={bw * 0.7} height={h} rx="4" fill="#14A398" />
            <text x={i * bw + bw / 2} y={height - 10} textAnchor="middle" fontSize="10" style={{ fill: 'var(--mut)' }}>{d.label}</text>
            <text x={i * bw + bw / 2} y={height - 30 - h} textAnchor="middle" fontSize="9" style={{ fill: 'var(--ink)' }}>{fmt(d.value)}</text>
          </g>
        )
      })}
    </svg>
  )
}
