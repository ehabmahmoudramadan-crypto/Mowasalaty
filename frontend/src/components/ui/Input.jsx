export default function Input({ label, ...props }) {
  return (
    <label className="field">
      {label}
      <input className="input" {...props} />
    </label>
  )
}
