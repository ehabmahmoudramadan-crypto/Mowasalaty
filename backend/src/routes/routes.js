import { fail } from '../middleware/errorHandler.js'

export default (r, db) => {
  const withStations = (rt) => ({ ...rt, stations: db.prepare('SELECT id,seq,name_en,name_ar,lat,lng FROM stations WHERE route_id=? ORDER BY seq').all(rt.id) })

  r.get('/api/routes', () => db.prepare('SELECT * FROM routes ORDER BY id').all().map(withStations))

  r.get('/api/routes/:id', ({ params }) => {
    const rt = db.prepare('SELECT * FROM routes WHERE id=?').get(params.id)
    if (!rt) fail(404, 'Route not found')
    return withStations(rt)
  })

  r.get('/api/schedules', ({ query }) => db.prepare(
    `SELECT s.id,s.departure,s.status,r.code route_code,r.name_en,r.name_ar,v.code vehicle_code
     FROM schedules s JOIN routes r ON r.id=s.route_id JOIN vehicles v ON v.id=s.vehicle_id
     ${query.routeId ? 'WHERE s.route_id=?' : ''} ORDER BY s.departure`).all(...(query.routeId ? [Number(query.routeId)] : [])))
}
