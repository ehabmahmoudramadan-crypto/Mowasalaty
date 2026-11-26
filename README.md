# Mowasalaty (مواصلاتي)

Cairo public transport platform: passenger app, driver app, admin dashboard.

## Project Overview

Mowasalaty is a smart transport platform that helps passengers track buses, pay fares electronically, and view real-time vehicle information. The platform connects passengers, drivers, and administrators through a unified system with live tracking, wallet payments, and trip management.

**Team:** Team Infinity - DEPI Initiative  
**Course:** Digital Egypt Pioneers Initiative (DEPI)  
**Final Delivery:** 1 December 2026  
**Presentation:** 7 December 2026

## Project Structure

```
Mowasalaty/
├── backend/         # Node.js REST API + SQLite
│   ├── src/
│   │   ├── app.js          # Main HTTP server creator
│   │   ├── server.js       # Entry point, DB init, seeding
│   │   ├── config/db.js    # SQLite database configuration
│   │   ├── schema.sql      # Database schema (17 tables)
│   │   ├── seed.js         # Demo data seeder (7 days of trips)
│   │   ├── middleware/     # Auth, error handling
│   │   ├── routes/         # API route handlers
│   │   └── simulation/     # Bus simulator (GPS positions + ETA)
├── frontend/        # React + Vite web application
│   ├── src/
│   │   ├── pages/          # All screen components (passenger/driver/admin)
│   │   ├── components/     # UI components (buttons, cards, maps)
│   │   ├── layouts/        # Role-based layout wrappers
│   │   ├── lib/            # API client, hooks, format utilities
│   │   ├── i18n/           # Arabic/English localization (RTL/LTR)
│   │   ├── styles/         # CSS tokens and global styles
│   │   └── App.jsx         # Root component with routing
├── docs/            # Project documentation
│   ├── api.md             # API endpoint summary
│   ├── db-schema.md       # Database schema description
│   └── demo-script.md     # Demo scenario guide
├── PROJECT_STATUS_REPORT.md  # Project status and gap analysis
├── MVP_DEVELOPMENT_PLAN.md   # Day-by-day development plan
├── API_DOCUMENTATION.md      # Full API documentation
└── TEST_CASES.md             # Test cases and success criteria
```

## Running the Project

### Prerequisites
- Node.js 22.5 or newer
- npm or yarn

### Backend Setup
```bash
cd backend
npm start          # API running on http://localhost:4000/api
# Auto-seeds demo data on first run (empty database)
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev        # React dev server on http://localhost:5173
```

### Demo Login Credentials

| Role | Phone | Password | Notes |
|------|-------|----------|-------|
| Admin | 01000000000 | admin123 | Full access to all admin functions |
| Passenger | 01000000001 | pass1234 | Can browse, pay, view trips |
| Driver | 01000000002 | driver123 | Can start/end trips, view dashboard |

## API Documentation

Full API documentation available in `API_DOCUMENTATION.md`. Key endpoints:

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/me` - Current user + balance

### Routes & Live Tracking
- `GET /api/routes` - All routes with stations
- `GET /api/live` - Simulated vehicle positions
- `GET /api/live/eta?stationId=:id` - ETA to station
- `GET /api/schedules?routeId=:id` - Departures

### Passenger
- `GET /api/wallet` - Balance and transactions
- `POST /api/wallet/topup` - Top up wallet (10-1000 EGP)
- `POST /api/trips/pay` - Pay fare, create trip
- `GET /api/trips` - Trip history
- `POST /api/qr/token` - Generate QR payment token
- `POST /api/qr/validate` - Validate QR and pay

### Driver
- `GET /api/driver/me` - Driver dashboard
- `POST /api/driver/run/start` - Start trip
- `POST /api/driver/run/end` - End trip

### Admin
- `GET /api/admin/overview` - KPIs and fleet status
- `GET /api/admin/payments` - Payment totals
- `GET /api/admin/reports` - 7-day reports

## Database Schema

The project uses SQLite with 17 tables covering:

1. **users** - All user accounts (passenger/driver/admin roles)
2. **routes** - bus lines with codes and fares
3. **stations** - stops per route with GPS coordinates
4. **vehicles** - buses assigned to routes
5. **drivers** - driver profiles linked to users and vehicles
6. **trips** - completed journeys with payment method
7. **transactions** - wallet ledger (topups, fares)
8. **notifications** - passenger inbox
9. **schedules** - timetable entries
10. **runs** - driver active trip runs
11. **qr_tokens** - QR code payment tokens (NEW)
12. **ride_events** - boarding/alighting events (NEW)

**Key Relationships:**
- User → Role (passenger/driver/admin) determines access
- Route → Stations (1:N) → Vehicles (1:N) → Trips (1:N)
- User → Trips (1:N) → Transactions (1:N)
- Driver → Runs (1:N) → Vehicle (1:1)

## Features Implemented

### Core Features ✅
- User authentication (register/login) with JWT
- Role-based access control (passenger/driver/admin)
- Route browsing with station details
- Simulated live GPS tracking of vehicles
- ETA estimation to stations
- Smart wallet with balance and top-up
- Trip creation and history
- Driver trip start/end management
- Admin dashboard with KPIs and reports
- Arabic/English bilingual support (RTL/LTR)
- SVG map visualization of routes and vehicles
- Smart card freeze/unfreeze functionality
- Notifications system

### Enhanced Features 🔄 (Recently Added)
- **QR Code Payment System**: Generate secure QR tokens, validate, and deduct fare atomically
- **Ride Event Tracking**: Log boarding/alighting events for occupancy calculation
- **Real Occupancy from Events**: Live tracking shows occupancy based on actual events when available
- **Database Schema Enhancements**: Added qr_tokens and ride_events tables

### Status Simulation ⚠️
- GPS positions are simulated (clock-based loop along route stations)
- Occupancy has simulated fallback when no ride events exist
- Payment uses simulated backend (SQLite, no real gateway)
- Smart card is software-only (freeze flag, no NFC hardware)

## Screens

### Passenger Screens
- Splash / Onboarding
- Login / Register
- Home (with live tracking)
- Routes and Route Details
- Live Tracking Map
- Wallet and Top-up
- QR Code Payment
- Trip History
- Profile and Settings
- Smart Card Management

### Driver Screens
- Driver Login
- Driver Dashboard
- Assigned Vehicle and Route
- Start / End Trip
- Active Trip Status

### Admin Screens
- Admin Login
- Dashboard Overview
- Live Fleet Map
- Vehicles and Drivers Management
- Routes and Stations Management
- Payments and Reports
- Occupancy Monitoring

## Development Status

| Feature | Status |
|---------|--------|
| Authentication System | ✅ Complete |
| Route Browsing | ✅ Complete |
| Live GPS Tracking (Simulated) | ✅ Complete |
| Wallet System | ✅ Complete |
| QR Code Payment | 🔄 Recent Enhancement |
| Ride Event Tracking | 🔄 Recent Enhancement |
| Driver Trip Management | ✅ Complete |
| Admin Dashboard | ✅ Complete |
| Bilingual UI (AR/EN) | ✅ Complete |
| Map Visualization | ✅ Complete |
| Notifications | ✅ Complete |

## Project Phases (DEPI Requirements)

1. **Wireframe** - Initial screen layouts (completed)
2. **UI & UX Design** - Visual design and prototype (completed)
3. **Prototype** - Figma interactive prototype (completed)
4. **Front-end Development** - React interfaces (completed)
5. **Workflow Flowcharts** - Process diagrams (completed)
6. **Database Structure** - ERD and schema (completed + enhancements)
7. **Back-end API** - Node.js REST API (completed + QR + ride events)

## Team Roles

| Member | Role | Focus |
|--------|------|-------|
| Ehab Mahmoud Ramadan Khalil | Team Leader, Frontend & DB | Backend API, DB schema, documentation |
| Mariam Hosny Armanuos Zohry | Frontend & DevOps | Frontend refinements, deployment |
| Yusif Hamdi Abdelkareem Sayed | Frontend & UI/UX | UI/UX, design system, accessibility |
| Merola Ehab Dawod Abd El Maseh | Backend Focus | API completion, testing |
| Marina Magdy Khalaf Yacoup | Testing & QA | Test cases, demo preparation |

## Known Limitations

- GPS positions are simulated, not from real devices
- QR payment is token-based, not integrated with real payment gateway
- Smart card is software-only (freeze flag, no NFC hardware)
- Occupancy calculation relies on recorded ride events
- No real-time data from external transport authorities
- Database is SQLite (not scalable to production volumes without migration)

## Future Improvements

- Real GPS integration (device location posting)
- Real payment gateway integration (Fawry, credit cards)
- NFC/smart card hardware integration
- Predictive ETA algorithms
- Advanced analytics and reporting
- CSV export from reports
- Performance optimization
- Comprehensive test suite

---

**Mowasalaty** - Your Journey, Smarter.