import crypto from 'node:crypto'

const SECRET = () => process.env.JWT_SECRET || 'dev-secret'
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url')
const mac = (s) => crypto.createHmac('sha256', SECRET()).update(s).digest('base64url')

export const sign = (payload) => {
  const h = b64({ alg: 'HS256', typ: 'JWT' })
  const b = b64({ ...payload, exp: Date.now() + 7 * 864e5 })
  return `${h}.${b}.${mac(h + '.' + b)}`
}
export const verify = (token) => {
  try {
    const [h, b, s] = token.split('.')
    if (s !== mac(h + '.' + b)) return null
    const p = JSON.parse(Buffer.from(b, 'base64url'))
    return p.exp > Date.now() ? p : null
  } catch { return null }
}
export const hash = (pw) => {
  const salt = crypto.randomBytes(16).toString('hex')
  return salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex')
}
export const check = (pw, stored) => {
  const [salt, key] = stored.split(':')
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), crypto.scryptSync(pw, salt, 32))
}
export const authUser = (req, db) => {
  const p = verify((req.headers.authorization || '').replace('Bearer ', ''))
  if (!p) return null
  // Include company_id for company-level data isolation
  const user = db.prepare('SELECT id,name,phone,role,balance,status,company_id FROM users WHERE id=?').get(p.id)
  return user
}
