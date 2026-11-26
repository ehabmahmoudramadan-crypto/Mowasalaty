import { positions } from '../simulation/busSimulator.js'

export default (r, db) => {
  const startOfDay = (offset = 0) => new Date(new Date().setHours(0, 0, 0, 0) - offset * 864e5).getTime()

  r.get('/api/admin/overview', ['admin'], () => {
    const t = startOfDay()
    const today = db.prepare('SELECT COUNT(*) trips, COALESCE(SUM(fare),0) revenue FROM trips WHERE created_at>=?').get(t)
    const fleet = positions(db)
    const hourly = Array.from({ length: 12 }, (_, i) => {
      const from = Date.now() - (11 - i) * 36e5
      return { hour: new Date(from).getHours(), count: db.prepare('SELECT COUNT(*) c FROM trips WHERE created_at>=? AND created_at<?').get(from, from + 36e5).c }
    })
    return {
      tripsToday: today.trips, revenueToday: today.revenue,
      activeVehicles: fleet.filter((v) => v.status === 'active').length, totalVehicles: fleet.length,
      passengersTotal: db.prepare("SELECT COUNT(*) c FROM users WHERE role='passenger'").get().c,
      occupancyAvg: Math.round(fleet.filter((v) => v.status === 'active').reduce((s, v) => s + v.occupancy, 0) / Math.max(1, fleet.filter((v) => v.status === 'active').length)),
      hourly, fleet,
    }
  })

  r.get('/api/admin/reports', ['admin'], () => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const from = startOfDay(6 - i), s = db.prepare('SELECT COUNT(*) trips, COALESCE(SUM(fare),0) revenue FROM trips WHERE created_at>=? AND created_at<?').get(from, from + 864e5)
      return { day: from, ...s }
    })
    return {
      days,
      routes: db.prepare(`SELECT r.code,r.name_en,r.name_ar,COUNT(t.id) trips,COALESCE(SUM(t.fare),0) revenue FROM routes r LEFT JOIN trips t ON t.route_id=r.id AND t.created_at>=? GROUP BY r.id ORDER BY revenue DESC`).all(startOfDay(6)),
      totals: db.prepare('SELECT COUNT(*) trips, COALESCE(SUM(fare),0) revenue FROM trips WHERE created_at>=?').get(startOfDay(6)),
    }
  })
}
