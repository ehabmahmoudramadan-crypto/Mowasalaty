import { positions } from '../simulation/busSimulator.js'

export default (r, db) => {
  r.get('/api/admin/vehicles', ['admin'], () => {
    const live = Object.fromEntries(positions(db).map((p) => [p.id, p]))
    const today = new Date().setHours(0, 0, 0, 0)
    return db.prepare(
      `SELECT v.id,v.code,v.plate,v.capacity,v.status,r.code route_code,u.name driver_name,
        (SELECT COUNT(*) FROM trips t WHERE t.vehicle_id=v.id AND t.created_at>=?) trips_today
       FROM vehicles v JOIN routes r ON r.id=v.route_id
       LEFT JOIN drivers d ON d.vehicle_id=v.id LEFT JOIN users u ON u.id=d.user_id ORDER BY v.id`).all(today)
      .map((v) => ({ ...v, occupancy: live[v.id]?.occupancy ?? 0 }))
  })
}
