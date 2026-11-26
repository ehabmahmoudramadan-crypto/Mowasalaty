import { sign, hash, check } from '../middleware/auth.js'
import { fail } from '../middleware/errorHandler.js'

const pub = (u) => ({ id: u.id, name: u.name, phone: u.phone, role: u.role })

export default (r, db) => {
  r.post('/api/auth/register', ({ body }) => {
    const { name, phone, password, email } = body
    if (!name || !/^01\d{9}$/.test(phone || '')) fail(400, 'Valid name and Egyptian mobile number (01XXXXXXXXX) required')
    if ((password || '').length < 6) fail(400, 'Password must be at least 6 characters')
    if (db.prepare('SELECT 1 FROM users WHERE phone=?').get(phone)) fail(409, 'This phone number is already registered')
    const last4 = String(1000 + Math.floor(Math.random() * 9000))
    const id = Number(db.prepare("INSERT INTO users(name,phone,email,password_hash,role,balance,card_last4,created_at) VALUES(?,?,?,?,'passenger',0,?,?)")
      .run(name, phone, email || null, hash(password), last4, Date.now()).lastInsertRowid)
    const u = db.prepare('SELECT * FROM users WHERE id=?').get(id)
    return { token: sign({ id }), user: pub(u) }
  })

  r.post('/api/auth/login', ({ body }) => {
    const u = db.prepare('SELECT * FROM users WHERE phone=?').get(body.phone || '')
    if (!u || !check(body.password || '', u.password_hash)) fail(401, 'Wrong phone number or password')
    if (u.status !== 'active') fail(403, 'Account is suspended')
    return { token: sign({ id: u.id }), user: pub(u) }
  })

  r.get('/api/me', ['passenger', 'driver', 'admin'], ({ user }) => ({ ...pub(user), balance: user.balance }))
}
