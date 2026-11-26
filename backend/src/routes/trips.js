import { fail } from '../middleware/errorHandler.js'

export default (r, db) => {
  r.post('/api/trips/pay', ['passenger'], ({ user, body }) => {
    const v = db.prepare('SELECT v.*, r.fare FROM vehicles v JOIN routes r ON r.id=v.route_id WHERE v.id=?').get(Number(body.vehicleId))
    if (!v || v.status !== 'active') fail(404, 'Vehicle not available')
    const u = db.prepare('SELECT balance, card_frozen FROM users WHERE id=?').get(user.id)
    if (u.card_frozen) fail(403, 'Your smart card is frozen')
    if (u.balance < v.fare) fail(402, 'Not enough balance. Top up first.')
    const ref = 'MW-' + Math.floor(1e5 + Math.random() * 9e5), now = Date.now()

    // Check for existing QR token or create ride event
    const qrToken = db.prepare('SELECT * FROM qr_tokens WHERE passenger_id=? AND used=0 LIMIT 1').get(user.id)

    db.exec('BEGIN')
    try {
      db.prepare('UPDATE users SET balance=balance-? WHERE id=?').run(v.fare, user.id)
      const method = qrToken ? 'qr' : 'wallet'
      const insertResult = db.prepare("INSERT INTO trips(passenger_id,route_id,vehicle_id,fare,method,ref,created_at) VALUES(?,?,?,?,'?',?,?)")
        .run(user.id, v.route_id, v.id, v.fare, method, ref, now)
      const tripId = insertResult.lastInsertRowid

      // Create transaction record
      const tripRef = method === 'qr' ? ref : 'MW-' + Math.floor(1e5 + Math.random() * 9e5)
      db.prepare("INSERT INTO transactions(user_id,type,amount,ref,created_at) VALUES(?,'fare',?,?,?)")
        .run(user.id, v.fare, tripRef, now)

      // Create ride event - boarding
      db.prepare("INSERT INTO ride_events(trip_id,passenger_id,event_type,timestamp) VALUES(?,?, 'board',?)")
        .run(tripId, user.id, now)

      // Create notification
      const fareMethod = method === 'qr' ? 'QR payment' : 'Wallet fare'
      db.prepare("INSERT INTO notifications(user_id,title,body,created_at) VALUES(?,?,?,?)")
        .run(user.id, 'Payment complete', `EGP ${v.fare.toFixed(2)} paid via ${fareMethod}. Have a safe trip.`, now)

      if (qrToken) {
        // Mark QR token as used
        db.prepare('UPDATE qr_tokens SET used=1 WHERE passenger_id=? AND used=0').run(user.id)
      }

      db.exec('COMMIT')
    } catch (e) { db.exec('ROLLBACK'); throw e }

    const passengerBalance = db.prepare('SELECT balance FROM users WHERE id=?').get(user.id)
    return { ref, fare: v.fare, balance: passengerBalance.balance, vehicle: v.code, method, createdAt: now }
  })

  r.get('/api/trips', ['passenger'], ({ user }) => db.prepare(
    `SELECT t.id,t.fare,t.method,t.ref,t.created_at,r.code route_code,r.name_en,r.name_ar,v.code vehicle_code
     FROM trips t JOIN routes r ON r.id=t.route_id JOIN vehicles v ON v.id=t.vehicle_id
     WHERE t.passenger_id=? ORDER BY t.created_at DESC LIMIT 100`).all(user.id))
}
