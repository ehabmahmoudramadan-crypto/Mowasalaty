export default (r, db) => {
  r.get('/api/notifications', ['passenger'], ({ user }) =>
    db.prepare('SELECT id,title,body,read,created_at FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50').all(user.id))
  r.post('/api/notifications/read', ['passenger'], ({ user }) => {
    db.prepare('UPDATE notifications SET read=1 WHERE user_id=?').run(user.id)
    return { ok: true }
  })
}
