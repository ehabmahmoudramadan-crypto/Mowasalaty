import http from 'node:http'
import { authUser } from './middleware/auth.js'
import { HttpError } from './middleware/errorHandler.js'
import auth from './routes/auth.js'
import wallet from './routes/wallet.js'
import trips from './routes/trips.js'
import routes from './routes/routes.js'
import live from './routes/live.js'
import notifications from './routes/notifications.js'
import vehicles from './routes/vehicles.js'
import drivers from './routes/drivers.js'
import passengers from './routes/passengers.js'
import booking from './routes/booking.js'
import payments from './routes/payments.js'
import reports from './routes/reports.js'

export function createApp(db) {
  const table = []
  const add = (m) => (p, a, b) => {
    const keys = []
    const re = new RegExp('^' + p.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '/?$')
    table.push({ m, re, keys, roles: b ? a : null, h: b || a })
  }
  const r = { get: add('GET'), post: add('POST') }
  ;[auth, wallet, trips, routes, live, notifications, vehicles, drivers, passengers, booking, payments, reports].forEach((f) => f(r, db))

  return http.createServer(async (req, res) => {
    const send = (s, o) => {
      res.writeHead(s, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' })
      res.end(o === undefined ? '' : JSON.stringify(o))
    }
    if (req.method === 'OPTIONS') return send(204)
    try {
      const url = new URL(req.url, 'http://x')
      const params = {}
      let hit
      for (const e of table) {
        if (e.m !== req.method) continue
        const mt = e.re.exec(url.pathname)
        if (mt) { hit = e; e.keys.forEach((k, i) => (params[k] = decodeURIComponent(mt[i + 1]))); break }
      }
      if (!hit) throw new HttpError(404, 'Not found')
      const user = authUser(req, db)
      if (hit.roles) {
        if (!user) throw new HttpError(401, 'Login required')
        if (!hit.roles.includes(user.role)) throw new HttpError(403, 'Forbidden')
      }
      let body = {}
      if (req.method === 'POST') {
        let s = ''
        for await (const c of req) s += c
        try { body = s ? JSON.parse(s) : {} } catch { throw new HttpError(400, 'Invalid JSON') }
      }
      send(200, await hit.h({ user, params, query: Object.fromEntries(url.searchParams), body }))
    } catch (e) {
      send(e.status || 500, { error: e.status ? e.message : 'Server error' })
      if (!e.status) console.error(e)
    }
  })
}
