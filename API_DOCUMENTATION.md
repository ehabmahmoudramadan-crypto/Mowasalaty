# Mowasalaty API Documentation
**Base URL:** `http://localhost:4000/api`
**Data Format:** JSON
**Authentication:** `Authorization: Bearer <token>` for protected routes
**Roles:** **P** passenger · **D** driver · **A** admin · public = no token
**Server:** Node.js + SQLite (REST API)
**Version:** 1.0 (DEPI Project - Team Infinity)

---
## Authentication Endpoints

| Method | Path | Role | Body | Response | Description |
|--------|------|------|------|----------|-------------|
| POST | /auth/register | public | `{name, phone (01XXXXXXXXX), password, email?}` | `{token, user}` | Register new user as passenger |
| POST | /auth/login | public | `{phone, password}` | `{token, user}` | Login existing user |
| GET | /me | any | - | `{token, user, balance}` | Get current user info |

### Register Example
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ahmed Hassan",
  "phone": "01000000001",
  "password": "pass1234",
  "email": "ahmed@example.com"
}
```

### Login Example
```http
POST /api/auth/login
Content-Type: application/json

{
  "phone": "01000000001",
  "password": "pass1234"
}
```

---
## Public (Maps and Schedules) - No Auth Required

| Method | Path | Response | Description |
|--------|------|----------|-------------|
| GET | /routes | Array | List all routes with stations and details |
| GET | /routes/:id | Object | One route with its stations |
| GET | /live | Array | Simulated vehicle positions + occupancy |
| GET | /live/eta?stationId=:id | Array | ETA to specific station |
| GET | /schedules?routeId=:id | Array | Departures for a route |

### Get All Routes
```http
GET /api/routes
```

### Get Live Positions
```http
GET /api/live
```

### Get ETA to Station
```http
GET /api/live/eta?stationId=1
```

### Get Schedules
```http
GET /api/schedules?routeId=1
```

---
## Passenger Endpoints (P)

| Method | Path | Body | Response | Description |
|--------|------|------|----------|-------------|
| GET | /wallet | - | `{balance, card, transactions}` | View wallet balance and history |
| POST | /wallet/topup | `{amount}` | `{ref, balance}` | Top up wallet (10-1000 EGP) |
| GET | /card | - | `{last4, frozen, balance}` | View smart card status |
| POST | /card/freeze | - | `{last4, frozen}` | Toggle card freeze/unfreeze |
| POST | /trips/pay | `{vehicleId}` | `{ref, fare, balance, vehicle, method, createdAt}` | Pay fare and create trip |
| GET | /trips | - | Array | Passenger trip history |
| GET | /notifications | - | Array | Passenger notifications |
| POST | /notifications/read | - | `{ok: true}` | Mark all notifications as read |
| POST | /qr/token | `{vehicleId}` | `{token, vehicleCode, fare, expiresAt, createdAt}` | Generate QR code token |
| POST | /qr/validate | `{token}` | `{ref, fare, balance, vehicle, tripId, qrValidated}` | Validate QR and complete payment |

### Get Wallet
```http
GET /api/wallet
```
**Response:**
```json
{
  "balance": 150.00,
  "card": { "last4": "4827", "frozen": false },
  "transactions": [
    { "id": 1, "type": "topup", "amount": 100.00, "ref": "TP-123456", "created_at": 1234567890 }
  ]
}
```

### Top Up Wallet
```http
POST /api/wallet/topup
Content-Type: application/json

{
  "amount": 50
}
```

**Response:**
```json
{
  "ref": "TP-789012",
  "balance": 200.00
}
```

### QR Payment Flow

#### Step 1: Generate QR Token
```http
POST /api/qr/token
Content-Type: application/json

{
  "vehicleId": 1
}
```

**Response:**
```json
{
  "token": "QR-789012",
  "vehicleCode": "AS-104",
  "fare": 12.00,
  "expiresAt": 1700000000000,
  "createdAt": 1700000000000
}
```

#### Step 2: Validate QR and Pay
```http
POST /api/qr/validate
Content-Type: application/json

{
  "token": "QR-789012"
}
```

**Response:**
```json
{
  "ref": "MW-123456",
  "fare": 12.00,
  "balance": 138.00,
  "vehicle": "AS-104",
  "tripId": 42,
  "qrValidated": true
}
```

---
## Driver Endpoints (D)

| Method | Path | Body | Response | Description |
|--------|------|------|----------|-------------|
| GET | /driver/me | - | `{name, vehicle, run, stations, stats, currentOccupancy, currentPassengers}` | View driver dashboard |
| POST | /driver/run/start | - | `{id, startedAt}` | Start a trip run |
| POST | /driver/run/end | - | `{id, durationMin, passengers, revenue}` | End trip run |

### Get Driver Me
```http
GET /api/driver/me
```

**Response:**
```json
{
  "name": "Mahmoud Ali",
  "vehicle": {
    "id": 1,
    "code": "AS-104",
    "plate": "أ ب ج 1000",
    "route_code": "41",
    "name_ar": "محطة رمسيس ← جامعة القاهرة",
    "fare": 12
  },
  "run": null,
  "stations": [...],
  "stats": { "passengers": 15, "revenue": 180.0, "runsToday": 3 },
  "currentOccupancy": 12,
  "currentPassengers": 12
}
```

### Start Trip
```http
POST /api/driver/run/start
```

**Response:**
```json
{
  "id": 1,
  "startedAt": 1700000000000
}
```

### End Trip
```http
POST /api/driver/run/end
```

**Response:**
```json
{
  "id": 1,
  "durationMin": 45,
  "passengers": 12,
  "revenue": 150.00
}
```

---
## Admin Endpoints (A)

| Method | Path | Response | Description |
|--------|------|----------|-------------|
| GET | /admin/overview | - | `{tripsToday, revenueToday, activeVehicles, totalVehicles, passengersTotal, occupancyAvg, hourly, fleet}` | KPIs and fleet status |
| GET | /admin/payments | - | `{today, ledger}` | Payment totals and ledger |
| GET | /admin/reports | - | `{days, routes, totals}` | 7-day reports |
| GET | /admin/vehicles | - | Array | All vehicles with occupancy |
| GET | /admin/drivers | - | Array | All drivers with status |
| GET | /admin/passengers | - | Array | All passengers with balance |

### Get Admin Overview
```http
GET /api/admin/overview
```

**Response:**
```json
{
  "tripsToday": 240,
  "revenueToday": 2880.00,
  "activeVehicles": 5,
  "totalVehicles": 8,
  "passengersTotal": 42,
  "occupancyAvg": 65,
  "hourly": [
    { "hour": 7, "count": 25 },
    { "hour": 8, "count": 30 }
  ],
  "fleet": [
    {
      "id": 1,
      "code": "AS-104",
      "status": "active",
      "occupancy": 68,
      "passengers": 32
    }
  ]
}
```

### Get 7-Day Reports
```http
GET /api/admin/reports
```

**Response:**
```json
{
  "days": [
    { "day": 1700000000000, "trips": 30, "revenue": 360.00 },
    { "day": 1700010000000, "trips": 45, "revenue": 540.00 }
  ],
  "routes": [
    { "code": "41", "trips": 15, "revenue": 180.00 }
  ],
  "totals": { "trips": 75, "revenue": 900.00 }
}
```

---
## Error Handling

All errors return JSON in this format:
```json
{ "error": "Message describing the error" }
```

HTTP Status Codes:
- **400** - Bad request (invalid input, missing fields)
- **401** - Unauthorized (login required)
- **402** - Payment required (insufficient balance)
- **403** - Forbidden (role not allowed)
- **404** - Not found (resource doesn't exist)
- **409** - Conflict (already in progress, vehicle not available)
- **410** - Gone (QR token expired)

---
## Input Validation Rules

- Phone numbers must match pattern: `01XXXXXXXXX` (11 digits starting with 01)
- Password must be at least 6 characters
- Top-up amount must be between 10 and 1000 EGP
- QR token validity: 5 minutes from generation
- Vehicle ID must exist and have status 'active'
- Fare amounts must be positive numbers

---
## Security Notes

- JWT tokens expire after 7 days (7 * 86400000 ms)
- Passwords are hashed using scrypt algorithm
- QR tokens are single-use and expire after 5 minutes
- Wallet transactions are atomic (BEGIN/COMMIT)
- Role-based access control enforced on all protected endpoints
- CORS allows all origins (*) - restrict for production
- sensitive data (passwords, card numbers) not exposed in API responses