// Simulated live fleet: each active vehicle loops along its route's stations.
export const SIM_MIN = 24 // one full loop = 24 simulated minutes

export function positions(db, now = Date.now()) {
  const st = {}
  db.prepare('SELECT * FROM stations ORDER BY route_id,seq').all().forEach((s) => (st[s.route_id] ??= []).push(s))
  return db.prepare('SELECT * FROM vehicles').all().map((v) => {
    const S = st[v.route_id] || []
    const base = { id: v.id, code: v.code, plate: v.plate, routeId: v.route_id, capacity: v.capacity, status: v.status }
    if (v.status !== 'active' || S.length < 2) return { ...base, progress: 0, lat: S[0]?.lat, lng: S[0]?.lng, occupancy: 0, passengers: 0 }

    // Try to get real occupancy from ride events if available
    const realOcc = getRealOccupancy(db, v.id, now)
    if (realOcc !== null) {
      const realPassengers = Math.min(realOcc, v.capacity)
      // Return a minimal valid position when using real occupancy
      return { ...base, progress: 0.5, lat: S[0]?.lat, lng: S[0]?.lng, nextStationId: S[1]?.id, occupancy: realOcc, passengers: realPassengers }
    }

    const period = 110 + (v.id % 4) * 15
    const p = ((now / 1000 + v.id * 23) % period) / period
    const seg = p * (S.length - 1), i = Math.min(Math.floor(seg), S.length - 2), f = seg - i
    const a = S[i], b = S[i + 1]
    const occ = Math.round(35 + 55 * Math.abs(Math.sin(now / 90000 + v.id)))
    return { ...base, progress: +p.toFixed(4), lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f,
      nextStationId: b.id, occupancy: occ, passengers: Math.round((occ / 100) * v.capacity) }
  })
}

function getRealOccupancy(db, vehicleId, now) {
  // Calculate current occupancy from ride events
  const today = new Date().setHours(0, 0, 0, 0)
  const events = db.prepare('SELECT event_type, timestamp FROM ride_events WHERE trip_id IN (SELECT id FROM trips WHERE vehicle_id=? AND created_at>=?)').all(vehicleId, today)
  if (!events || events.length === 0) return null // No events, use simulation

  let boarded = 0, alighted = 0
  events.forEach((e) => {
    if (e.event_type === 'board') boarded++
    if (e.event_type === 'alight') alighted++
  })
  const currentOccupancy = Math.max(0, boarded - alighted)
  // Return current passengers, capped at capacity
  return Math.min(currentOccupancy, 200) // assuming max 200 based on seed data capacities
}

export function etaToStation(db, stationId) {
  const s = db.prepare('SELECT * FROM stations WHERE id=?').get(stationId)
  if (!s) return []
  const n = db.prepare('SELECT COUNT(*) c FROM stations WHERE route_id=?').get(s.route_id).c
  const f = s.seq / (n - 1)
  return positions(db).filter((v) => v.routeId === s.route_id && v.status === 'active')
    .map((v) => ({ vehicleId: v.id, code: v.code, minutes: Math.ceil((v.progress <= f ? f - v.progress : 1 - v.progress + f) * SIM_MIN) }))
    .sort((a, b) => a.minutes - b.minutes)
}
