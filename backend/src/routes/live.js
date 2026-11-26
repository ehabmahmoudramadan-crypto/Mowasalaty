import { positions, etaToStation } from '../simulation/busSimulator.js'

export default (r, db) => {
  r.get('/api/live', () => positions(db))
  r.get('/api/live/eta', ({ query }) => etaToStation(db, Number(query.stationId)))
}
