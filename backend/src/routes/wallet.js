import { fail } from '../middleware/errorHandler.js'

export default (r, db) => {
  const card = (id) => db.prepare('SELECT card_last4 last4, card_frozen frozen FROM users WHERE id=?').get(id)

  r.get('/api/wallet', ['passenger'], ({ user }) => ({
    balance: user.balance,
    card: card(user.id),
    transactions: db.prepare('SELECT id,type,amount,ref,created_at FROM transactions WHERE user_id=? ORDER BY created_at DESC LIMIT 30').all(user.id),
  }))

  r.post('/api/wallet/topup', ['passenger'], ({ user, body }) => {
    const amount = Number(body.amount)
    if (!(amount >= 10 && amount <= 1000)) fail(400, 'Amount must be between 10 and 1000 EGP')
    const ref = 'TP-' + Math.floor(1e5 + Math.random() * 9e5)
    db.exec('BEGIN')
    try {
      db.prepare('UPDATE users SET balance=balance+? WHERE id=?').run(amount, user.id)
      db.prepare("INSERT INTO transactions(user_id,type,amount,ref,created_at) VALUES(?,'topup',?,?,?)").run(user.id, amount, ref, Date.now())
      db.prepare('INSERT INTO notifications(user_id,title,body,created_at) VALUES(?,?,?,?)').run(user.id, 'Wallet top-up successful', `EGP ${amount.toFixed(2)} was added to your wallet.`, Date.now())
      db.exec('COMMIT')
    } catch (e) { db.exec('ROLLBACK'); throw e }
    return { ref, balance: user.balance + amount }
  })

  r.get('/api/card', ['passenger'], ({ user }) => ({ ...card(user.id), balance: user.balance }))

  r.post('/api/card/freeze', ['passenger'], ({ user }) => {
    db.prepare('UPDATE users SET card_frozen = 1 - card_frozen WHERE id=?').run(user.id)
    return card(user.id)
  })
}
