export default (r, db) => {
  r.get('/api/admin/passengers', ['admin'], () => db.prepare(
    `SELECT u.id,u.name,u.phone,u.status,u.balance,u.card_last4,u.created_at,
      (SELECT COUNT(*) FROM trips t WHERE t.passenger_id=u.id) trips,
      (SELECT MAX(created_at) FROM trips t WHERE t.passenger_id=u.id) last_trip
     FROM users u WHERE u.role='passenger' ORDER BY trips DESC, u.id LIMIT 200`).all())
}
