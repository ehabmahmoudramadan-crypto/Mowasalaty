import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
export const db = new DatabaseSync(process.env.DB_FILE || path.join(dir, '../../mowasalaty.sqlite'))
db.exec(fs.readFileSync(path.join(dir, '../db/schema.sql'), 'utf8'))
