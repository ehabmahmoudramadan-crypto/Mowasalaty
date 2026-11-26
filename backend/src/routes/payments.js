export default (r, db) => {
  const generateRef = () => 'MW-' + Math.floor(1e5 + Math.random() * 9e5)

  r.get('/api/admin/payments', ['admin'], () => {
    const t = new Date().setHours(0, 0, 0, 0)
    const sum = (type) => db.prepare('SELECT COALESCE(SUM(amount),0) s, COUNT(*) c FROM transactions WHERE type=? AND created_at>=?').get(type, t)
    return {
      today: { fares: sum('fare'), topups: sum('topup') },
      ledger: db.prepare(
        `SELECT x.id,x.type,x.amount,x.ref,x.created_at,u.name FROM transactions x JOIN users u ON u.id=x.user_id
         ORDER BY x.created_at DESC LIMIT 60`).all(),
    }
  })

  // Generate QR token for a trip
  r.post('/api/qr/token', ['passenger'], ({ user, body }) => {
    const { vehicleId } = body
    if (!vehicleId) fail(400, 'vehicleId required')

    const vehicle = db.prepare('SELECT * FROM vehicles WHERE id=?').get(Number(vehicleId))
    if (!vehicle) fail(404, 'Vehicle not found')

    const route = db.prepare('SELECT * FROM routes WHERE id=?').get(vehicle.route_id)
    if (!route) fail(404, 'Route not found')

    const fare = route.fare
    const now = Date.now()
    const expiresAt = now + 5 * 60 * 1000 // 5 minutes validity
    const ref = 'QR-' + Math.floor(1e5 + Math.random() * 9e5)

    // Check for existing unused token for this trip
    const existing = db.prepare('SELECT * FROM qr_tokens WHERE trip_id IS NULL AND used=0 AND passenger_id=?').get(user.id)
    if (existing) {
      // Revoke existing token
      db.prepare('UPDATE qr_tokens SET used=1 WHERE id=?').run(existing.id)
    }

    const id = Number(db.prepare("INSERT INTO qr_tokens(trip_id, passenger_id, vehicle_id, fare, ref, created_at, expires_at) VALUES(?,?,?,?,?,?,?)")
      .run(null, user.id, vehicle.id, fare, ref, now, expiresAt).lastInsertRowid)

    return { token: ref, vehicleCode: vehicle.code, fare, expiresAt, createdAt: now }
  })

  // Validate QR token and complete payment
  r.post('/api/qr/validate', ['passenger'], ({ user, body }) => {
    const { token } = body
    if (!token) fail(400, 'token required')

    const qr = db.prepare('SELECT * FROM qr_tokens WHERE ref=? AND used=0 AND passenger_id=?').get(token, user.id)
    if (!qr) fail(404, 'Invalid or already used QR token')

    if (qr.expires_at < Date.now()) {
      db.prepare('UPDATE qr_tokens SET used=1 WHERE ref=?').run(token)
      fail(410, 'QR token has expired')
    }

    // Check vehicle status
    const vehicle = db.prepare('SELECT * FROM vehicles WHERE id=?').get(qr.vehicle_id)
    if (!vehicle || vehicle.status !== 'active') fail(409, 'Vehicle is not available')

    // Check passenger balance
    const passenger = db.prepare('SELECT balance, card_frozen FROM users WHERE id=?').get(user.id)
    if (passenger.card_frozen) fail(403, 'Your smart card is frozen')
    if (passenger.balance < qr.fare) fail(402, 'Not enough balance. Top up first.')

    // Atomic deduction
    db.exec('BEGIN')
    try {
      db.prepare('UPDATE users SET balance=balance-? WHERE id=?').run(qr.fare, user.id)
      db.prepare("UPDATE qr_tokens SET used=1 WHERE ref=?").run(token)

      // Create trip record
      const tripRef = 'MW-' + Math.floor(1e5 + Math.random() * 9e5)
      const now = Date.now()
      db.prepare("INSERT INTO trips(passenger_id,route_id,vehicle_id,fare,method,ref,created_at) VALUES(?,?,?,?,'qr',?,?)")
        .run(user.id, vehicle.route_id, vehicle.id, qr.fare, tripRef, now)

      // Create transaction record
      db.prepare("INSERT INTO transactions(user_id,type,amount,ref,related_trip_id,created_at) VALUES(?,'fare',?,?,?,?)")
        .run(user.id, qr.fare, tripRef, now)

      // Create ride event - boarding
      db.prepare("INSERT INTO ride_events(trip_id,passenger_id,event_type,timestamp) VALUES((SELECT MAX(id) FROM trips WHERE ref=?),?, 'board',?)")
        .run(tripRef, user.id, now)

      // Create notification
      db.prepare("INSERT INTO notifications(user_id,title,body,created_at) VALUES(?,?,?,?)")
        .run(user.id, 'Payment complete', `EGP ${qr.fare.toFixed(2)} paid via QR. Have a safe trip.`, now)

      db.exec('COMMIT')

      const updatedPassenger = db.prepare('SELECT balance FROM users WHERE id=?').get(user.id)
      return {
        ref: tripRef,
        fare: qr.fare,
        balance: updatedPassenger.balance,
        vehicle: vehicle.code,
        tripId: qr.trip_id || (db.prepare('SELECT id FROM trips WHERE ref=?').get(tripRef).id),
        qrValidated: true,
      }
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  })
}
