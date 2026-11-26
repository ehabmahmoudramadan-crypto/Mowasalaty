import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Tiny .env loader (no dependencies)
const envFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '../.env')
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2]
  }
}

const { db } = await import('./config/db.js')
const { createApp } = await import('./app.js')
const { seed } = await import('./db/seed.js')

if (!db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
  seed(db)
  console.log('Empty database: seeded demo data.')
}
const port = process.env.PORT || 4000
createApp(db).listen(port, () => console.log(`Mowasalaty API running on http://localhost:${port}/api`))







