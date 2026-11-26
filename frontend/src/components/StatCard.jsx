export default function StatCard({ label, value, hint }) {
  return (
    <div className="stat">
      <p className="mut">{label}</p>
      <div className="v">{value}</div>
      {hint && <p className="mut">{hint}</p>}
    </div>
  )
}
