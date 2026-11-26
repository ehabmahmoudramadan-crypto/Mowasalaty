export default function Button({ variant, className = '', ...props }) {
  return <button className={`btn ${variant === 'ghost' ? 'ghost' : ''} ${className}`} {...props} />
}
