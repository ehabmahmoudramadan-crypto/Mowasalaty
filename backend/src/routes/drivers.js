import { fail } from '../middleware/errorHandler.js'

export default (r, db) => {
  const today = () => new Date().setHours(0, 0, 0, 0)
  const me = (user) => {
    const d = db.prepare('SELECT * FROM drivers WHERE user_id=?').get(user.id)
    if (!d || !d.vehicle_id) fail(404, 'No vehicle assigned to this driver')
    return d
  }

  r.get('/api/driver/me', ['driver'], ({ user }) => {
    const d = me(user)
    const v = db.prepare('SELECT v.*, r.code route_code, r.name_en, r.name_ar, r.fare FROM vehicles v JOIN routes r ON r.id=v.route_id WHERE v.id=?').get(d.vehicle_id)

    // Calculate current occupancy from ride events for this vehicle
    const today = new Date().setHours(0, 0, 0, 0)
    const startedAt = db.prepare("SELECT started_at FROM runs WHERE driver_id=? AND status='active'").get(d.id)?.started_at || 0
    const events = db.prepare('SELECT event_type, timestamp FROM ride_events WHERE trip_id IN (SELECT id FROM trips WHERE vehicle_id=? AND created_at>=?)').all(v.id, today)
    let boarded = 0, alighted = 0
    events.forEach((e) => {
      if (e.event_type === 'board') boarded++
      if (e.event_type === 'alight') alighted++
    })
    const currentOccupancy = Math.max(0, boarded - alighted)
    const currentPassengers = currentOccupancy

    const stats = db.prepare('SELECT COUNT(*) trips, COALESCE(SUM(fare),0) revenue FROM trips WHERE vehicle_id=? AND created_at>=?').get(v.id, today())
    return {
      name: user.name, vehicle: v, run: db.prepare("SELECT * FROM runs WHERE driver_id=? AND status='active'").get(d.id) || null,
      stations: db.prepare('SELECT id,seq,name_en,name_ar,lat,lng FROM stations WHERE route_id=? ORDER BY seq').all(v.route_id),
      stats: { passengers: stats.trips, revenue: stats.revenue, runsToday: db.prepare('SELECT COUNT(*) c FROM runs WHERE driver_id=? AND started_at>=?').get(d.id, today()).c },
      currentOccupancy,
      currentPassengers,
    }
  })

  r.post('/api/driver/run/start', ['driver'], ({ user }) => {
    const d = me(user)
    if (db.prepare("SELECT 1 FROM runs WHERE driver_id=? AND status='active'").get(d.id)) fail(409, 'A trip is already in progress')
    const v = db.prepare('SELECT * FROM vehicles WHERE id=?').get(d.vehicle_id)
    if (v.status !== 'active') fail(409, 'Vehicle is not available')
    const id = Number(db.prepare("INSERT INTO runs(driver_id,vehicle_id,route_id,status,started_at) VALUES(?,?,?,'active',?)").run(d.id, v.id, v.route_id, Date.now()).lastInsertRowid)
    return { id, startedAt: Date.now() }
  })

  r.post('/api/driver/run/end', ['driver'], ({ user }) => {
    const d = me(user)
    const run = db.prepare("SELECT * FROM runs WHERE driver_id=? AND status='active'").get(d.id)
    if (!run) fail(409, 'No trip in progress')
    const end = Date.now()
    db.prepare("UPDATE runs SET status='done', ended_at=? WHERE id=?").run(end, run.id)
    const s = db.prepare('SELECT COUNT(*) passengers, COALESCE(SUM(fare),0) revenue FROM trips WHERE vehicle_id=? AND created_at>=?').get(run.vehicle_id, run.started_at)
    return { id: run.id, durationMin: Math.max(1, Math.round((end - run.started_at) / 60000)), ...s }
  })

  r.get('/api/admin/drivers', ['admin'], () => {
    const t = today()
    return db.prepare(
      `SELECT d.id,u.name,u.phone,u.status,d.license,v.code vehicle_code,r.code route_code,
        (SELECT COUNT(*) FROM runs x WHERE x.driver_id=d.id AND x.status='active') on_trip,
        (SELECT COUNT(*) FROM runs x WHERE x.driver_id=d.id AND x.started_at>=?) runs_today
       FROM drivers d JOIN users u ON u.id=d.user_id LEFT JOIN vehicles v ON v.id=d.vehicle_id LEFT JOIN routes r ON r.id=v.route_id ORDER BY d.id`).all(t)
  })
}
