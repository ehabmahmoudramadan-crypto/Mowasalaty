// Deterministic QR-style code generated from a string (demo visual, not a real QR spec).
export default function QRCode({ value = 'mowasalaty' }) {
  const n = 25
  let s = [...value].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  const finder = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)
  const cells = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && r() > 0.52) cells.push(<rect key={x + '-' + y} x={x} y={y} width="1" height="1" />)
  const fp = (x, y) => (
    <g key={`f${x}${y}`}>
      <rect x={x + 0.5} y={y + 0.5} width="6" height="6" fill="none" stroke="currentColor" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  )
  return (
    <svg viewBox={`0 0 ${n} ${n}`} fill="currentColor" role="img" aria-label="QR code">
      {cells}{fp(0, 0)}{fp(n - 7, 0)}{fp(0, n - 7)}
    </svg>
  )
}
