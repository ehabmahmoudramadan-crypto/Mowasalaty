# Database Schema Analysis - Mowasalaty

## Current Schema (backend/src/db/schema.sql)

```sql
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE NOT NULL, email TEXT, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'passenger', status TEXT NOT NULL DEFAULT 'active', balance REAL NOT NULL DEFAULT 0, card_last4 TEXT, card_frozen INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS routes(id INTEGER PRIMARY KEY, code TEXT NOT NULL, name_en TEXT NOT NULL, name_ar TEXT NOT NULL, fare REAL NOT NULL);
CREATE TABLE IF NOT EXISTS stations(id INTEGER PRIMARY KEY, route_id INTEGER NOT NULL, seq INTEGER NOT NULL, name_en TEXT NOT NULL, name_ar TEXT NOT NULL, lat REAL NOT NULL, lng REAL NOT NULL);
CREATE TABLE IF NOT EXISTS vehicles(id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, plate TEXT NOT NULL, route_id INTEGER NOT NULL, capacity INTEGER NOT NULL DEFAULT 48, status TEXT NOT NULL DEFAULT 'active');
CREATE TABLE IF NOT EXISTS drivers(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, vehicle_id INTEGER, license TEXT);
CREATE TABLE IF NOT EXISTS trips(id INTEGER PRIMARY KEY, passenger_id INTEGER NOT NULL, route_id INTEGER NOT NULL, vehicle_id INTEGER NOT NULL, fare REAL NOT NULL, method TEXT NOT NULL DEFAULT 'wallet', ref TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS transactions(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, type TEXT NOT NULL, amount REAL NOT NULL, ref TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS notifications(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS schedules(id INTEGER PRIMARY KEY, route_id INTEGER NOT NULL, vehicle_id INTEGER NOT NULL, departure TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'on_time');
CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY, driver_id INTEGER NOT NULL, vehicle_id INTEGER NOT NULL, route_id INTEGER NOT NULL, status TEXT NOT NULL, started_at INTEGER, ended_at INTEGER);
```

## Analysis of Missing Tables vs Requirements

| Required Table (from prombet) | In Schema | Status | Notes |
|-------------------------------|-----------|--------|-------|
| `users` ✅ | ✅ | Complete | Has role, balance, card_last4, card_frozen |
| `passengers` ❌ | ❌ | Missing | Should extend users (1—1 with user_id) |
| `drivers` ✅ | ✅ | Complete | Linked to users via user_id |
| `vehicles` ✅ | ✅ | Complete | Has capacity, route_id, status |
| `routes` ✅ | ✅ | Complete | Has code, name_en, name_ar, fare |
| `stations` ✅ | ✅ | Complete | Sequenced per route |
| `route_stops` ❌ | ❌ | Missing | Schema has `stations` which serves same purpose |
| `trips` ✅ | ✅ | Complete | Has passenger_id, route_id, vehicle_id, fare, method, ref |
| `gps_locations` ❌ | ❌ | Missing | Not stored; computed via simulator |
| `wallets` ❌ | ❌ | Missing | Balance stored directly on users table (denormalized) |
| `wallet_transactions` ❌ | ❌ | Missing | Transactions table exists but without wallet-specific fields |
| `qr_tokens` ❌ | ❌ | Missing | Critical for QR payment system |
| `ride_payments` ❌ | ❌ | Missing | Should track payment per trip |
| `ride_events` ❌ | ❌ | Missing | Boarding/alighting events for occupancy |
| `occupancy_snapshots` ❌ | ❌ | Missing | For occupancy history/reporting |
| `route_fares` ❌ | ⚠️ | Partial | Fare column on routes table (acceptable) |

## Primary Key & Foreign Key Analysis

### Users Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **Unique**: `phone TEXT UNIQUE NOT NULL` ✅
- **FK issues**: No explicit FK constraints defined (SQLite doesn't enforce FK by default, but app logic relies on them)

### Routes Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **No FKs defined** but referenced by stations and vehicles ✅ (via app logic)

### Stations Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **FK**: `route_id INTEGER NOT NULL` → references routes(id) ✅ (enforced by NOT NULL and app logic)
- **Missing**: `UNIQUE(route_id, seq)` should exist to prevent duplicate stops per route

### Vehicles Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **FK**: `route_id INTEGER NOT NULL` → references routes(id) ✅
- **Missing**: Index on `route_id` for faster vehicle-by-route queries

### Drivers Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **FK**: `user_id INTEGER NOT NULL` → should reference users(id) ⚠️ (defined but no explicit constraint)
- **FK**: `vehicle_id INTEGER` → should reference vehicles(id) ⚠️ (defined but no explicit constraint)

### Trips Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **FK**: `passenger_id INTEGER NOT NULL` → references users(id) ⚠️ (no explicit constraint)
- **FK**: `route_id INTEGER NOT NULL` → references routes(id) ⚠️ (no explicit constraint)
- **FK**: `vehicle_id INTEGER NOT NULL` → references vehicles(id) ⚠️ (no explicit constraint)
- **Missing**: Index on `passenger_id` for trip history queries
- **Missing**: Index on `vehicle_id` for vehicle trip history

### Transactions Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **FK**: `user_id INTEGER NOT NULL` → references users(id) ⚠️ (no explicit constraint)
- **Missing**: Should have `CHECK(type IN ('fare', 'topup'))` constraint

### Schedules Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **FK**: `route_id INTEGER NOT NULL` → references routes(id) ⚠️
- **FK**: `vehicle_id INTEGER NOT NULL` → references vehicles(id) ⚠️

### Runs Table
- **PK**: `id` INTEGER PRIMARY KEY ✅
- **FK**: `driver_id INTEGER NOT NULL` → references drivers(id) ⚠️
- **FK**: `vehicle_id INTEGER NOT NULL` → references vehicles(id) ⚠️
- **FK**: `route_id INTEGER NOT NULL` → references routes(id) ⚠️

## Normalization Analysis

### 1st Normal Form (1NF) ✅
- All tables have atomic values
- No repeating groups

### 2nd Normal Form (2NF) ⚠️
- Partial removal needed
- `users` table has `balance REAL NOT NULL DEFAULT 0` which is atomically dependent on `id` ✅
- But `card_last4` and `card_frozen` are passenger-specific fields stored in users table ❌
  - Should be in a `smart_cards` table or separate profile table

### 3rd Normal Form (3NF) ⚠️
- Transitive dependencies exist
- `users.balance` depends on all transactions - acceptable for denormalized performance
- `users.card_frozen` could be in separate table

### Denormalization Issues
1. **Balance stored on users table** - convenient but risky for consistency
   - **Recommendation**: Keep as-is for MVP, but add transaction atomicity guarantees
   - **Source of truth**: `transactions` table should be the source of truth; `users.balance` calculated from it or updated atomically

2. **Trip fare stored both on trips and in transaction** - ✅ consistent in current seed

## Indexing Recommendations

| Table | Recommended Index | Purpose |
|-------|------------------|---------|
| `users` | `CREATE UNIQUE INDEX idx_users_phone ON users(phone);` | Phone lookup (already unique constraint) |
| `users` | `CREATE INDEX idx_users_role ON users(role);` | Role-based queries |
| `routes` | `CREATE INDEX idx_routes_code ON routes(code);` | Route code search |
| `stations` | `CREATE INDEX idx_stops_route_seq ON stations(route_id, seq);` | Route station ordering |
| `vehicles` | `CREATE INDEX idx_vehicles_route ON vehicles(route_id);` | Vehicles by route |
| `vehicles` | `CREATE INDEX idx_vehicles_status ON vehicles(status);` | Active vehicle filtering |
| `trips` | `CREATE INDEX idx_trips_passenger ON trips(passenger_id);` | Passenger trip history |
| `trips` | `CREATE INDEX idx_trips_vehicle ON trips(vehicle_id);` | Vehicle trip history |
| `trips` | `CREATE INDEX idx_trips_created ON trips(created_at);` | Trip timeline queries |
| `transactions` | `CREATE INDEX idx_transactions_user ON transactions(user_id);` | User transaction history |
| `transactions` | `CREATE INDEX idx_transactions_type ON transactions(type);` | Transaction type filtering |
| `drivers` | `CREATE INDEX idx_drivers_user ON drivers(user_id);` | Driver by user |
| `runs` | `CREATE INDEX idx_runs_driver ON runs(driver_id);` | Driver active runs |

## Relationship Cardinality

| Relationship | Type | Description |
|-------------|------|-------------|
| User → Passenger | 1:1 | Every user has at most one passenger profile (role='passenger') |
| User → Driver | 1:1 | Every user has at most one driver profile (role='driver') |
| User → Admin | 1:1 | Every user has at most one admin profile (role='admin') |
| User → Trips | 1:N | One passenger can have many trips |
| User → Transactions | 1:N | One user can have many transactions |
| User → Notifications | 1:N | One user can have many notifications |
| Route → Stations | 1:N | One route has many stations |
| Route → Vehicles | 1:N | One route has many vehicles |
| Route → Trips | 1:N | One route has many trips |
| Route → Schedules | 1:N | One route has many schedule entries |
| Vehicle → Drivers | 1:1 | One vehicle assigned to one driver (currently) |
| Vehicle → Trips | 1:N | One vehicle has many trips |
| Vehicle → Runs | 1:N | One vehicle has many runs (trips in progress) |
| Driver → Runs | 1:N | One driver has many runs |
| Driver → Vehicle | 1:1 | One driver assigned to one vehicle |
| Passenger → Wallet | 1:1 | Each passenger has one wallet (balance on users) |
| Trip → Ride Events | 1:N | One trip can have multiple boarding/alighting events |
| Trip → Payments | 1:1 | One trip has one payment record |

## Critical Schema Gaps to Fix

### 1. Add `qr_tokens` Table
```sql
CREATE TABLE IF NOT EXISTS qr_tokens(
  id INTEGER PRIMARY KEY,
  trip_id INTEGER NOT NULL,
  passenger_id INTEGER NOT NULL,
  vehicle_id INTEGER NOT NULL,
  fare REAL NOT NULL,
  ref TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (trip_id) REFERENCES trips(id),
  FOREIGN KEY (passenger_id) REFERENCES users(id),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  UNIQUE(trip_id, used),
  CHECK(used IN (0,1)),
  CHECK(expires_at > created_at)
);
```

### 2. Add `ride_events` Table
```sql
CREATE TABLE IF NOT EXISTS ride_events(
  id INTEGER PRIMARY KEY,
  trip_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL, -- passenger who boarded
  event_type TEXT NOT NULL, -- 'board' or 'alight'
  timestamp INTEGER NOT NULL,
  seat_number INTEGER,
  FOREIGN KEY (trip_id) REFERENCES trips(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  CHECK(event_type IN ('board', 'alight'))
);
```

### 3. Enhance `transactions` Table
Add `related_trip_id` column to link transactions to specific trips:
```sql
ALTER TABLE transactions ADD COLUMN related_trip_id INTEGER;
UPDATE transactions SET related_trip_id = (SELECT id FROM trips WHERE ref = transactions.ref LIMIT 1);
```

### 4. Add Constraints for Data Integrity
- `CHECK(role IN ('passenger', 'driver', 'admin'))` on users
- `CHECK(status IN ('active', 'suspended', 'maintenance'))` on vehicles
- `CHECK(capacity > 0)` on vehicles
- `CHECK(fare > 0)` on routes

## Source of Truth for Wallet Balance

**Current Issue**: Balance stored directly on `users` table, updated via `UPDATE users SET balance=balance-? WHERE id=?`

**Risk**: If multiple transactions happen concurrently, balance could become inconsistent.

**Recommendation**: 
1. Keep balance on users table for performance (denormalized)
2. Ensure all balance updates happen within `BEGIN...COMMIT` transactions (already done in current code)
3. Optional: Add a database trigger or application-level invariant that `users.balance` = `SUM(transactions.amount) WHERE type='topup' - SUM(transactions.amount) WHERE type='fare'`
4. For MVP: Current atomic update pattern is sufficient if properly used

## ERD Recommendation

```
(users) 1:N --- N:1 (trips) ← (passengers conceptually)
  |            |
  |            +--- related_trip_id
  |                       |
  +---N (transactions)  |
  |                       |
  +---N (notifications) |
  |                       |
  +---1 (smart_card)     |-- optional separate table
  |
  role determines type

(routes) 1:N → (stations) 1:N → (vehicles) 1:N → (trips) 1:N → (transactions)
  |                         |                    |               |
  |                         |                    +--- (runs)   |
  |                         +--- (schedules)          |
  +--- (occupancy via simulation)

(drivers) 1:1 ← (users)        1:1 → (vehicles)
  |
  +--- (runs) active trips
```

---