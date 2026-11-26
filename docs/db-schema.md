# Database schema (SQLite, `backend/src/db/schema.sql`)

| Table | Purpose | Key columns |
|---|---|---|
| users | passengers, drivers, admins | id, name, phone (unique), password_hash (scrypt), role, status, balance, card_last4, card_frozen |
| routes | bus lines | id, code, name_en, name_ar, fare |
| stations | stops per route | route_id, seq, name_en, name_ar, lat, lng |
| vehicles | buses | code, plate, route_id, capacity, status (active / maintenance) |
| drivers | driver profile | user_id → users, vehicle_id → vehicles, license |
| trips | paid journeys | passenger_id, route_id, vehicle_id, fare, method, ref, created_at |
| transactions | wallet ledger | user_id, type (fare / topup), amount, ref |
| notifications | passenger inbox | user_id, title, body, read |
| schedules | timetable | route_id, vehicle_id, departure, status |
| runs | driver trips | driver_id, vehicle_id, route_id, status, started_at, ended_at |

Relations: users 1—1 drivers · routes 1—N stations · routes 1—N vehicles · vehicles 1—N trips · users 1—N trips/transactions/notifications.

Live positions are not stored: `simulation/busSimulator.js` computes them from the clock and the route stations.
