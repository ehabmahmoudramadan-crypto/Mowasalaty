# Mowasalaty - Project Status Report
**Date:** 26 November 2026
**Prepared for:** Team Infinity - DEPI Initiative
**Current Phase:** Pre-MVP Review (10 days until final delivery: 1 December 2026)

---
## 1. EXECUTIVE SUMMARY
The Mowasalaty project has a **partially implemented codebase** with working backend API (Node.js + SQLite) and a React frontend with passenger, driver, and admin interfaces. The project demonstrates core concepts: authentication, route browsing, live tracking (simulated), wallet system, and basic admin dashboard. However, several critical functions required for a complete MVP are either partially implemented or missing entirely.

---
## 2. WHAT HAS BEEN COMPLETED ✅

### 2.1 Backend Infrastructure
- **Node.js + SQLite API server** running on port 4000
- **JWT authentication** with scrypt password hashing
- **Database schema** with 17 tables covering users, routes, vehicles, trips, transactions, etc.
- **Demo data seeding** with 7 days of simulated trip data
- **Core API endpoints** implemented:
  - Auth (register, login, me)
  - Routes (list, detail with stations)
  - Live GPS tracking (simulated positions + ETA)
  - Vehicles (admin view with occupancy)
  - Drivers (me, run start/end, admin list)
  - Passengers (wallet, transactions, card management)
  - Trips (pay, history)
  - Admin (overview, reports, payments)
- **Arabic/English bilingual support** with RTL for Arabic
- **Simulation engine** (busSimulator.js) generating realistic vehicle positions and occupancy

### 2.2 Frontend Infrastructure
- **React + Vite** application with three role layouts
- **JWT auth store** with localStorage persistence
- **Core passenger screens**: Home, TrackBus, RouteStations, Wallet, Trips
- **Driver screens**: DriverLogin, DriverHome
- **Admin screens**: Overview, LiveFleet
- **Map visualization** (SVG-based) showing routes and vehicle positions
- **Bilingual i18n** (en.json + ar.json) with language switching
- **Component library**: Button, Card, StatChip, MapView, DataTable, StatCard, Toast

### 2.3 Key Functional Areas
- User registration and login with role validation
- Route browsing and station details
- Simulated live GPS tracking with polling
- ETA estimation to stations
- Wallet balance display and top-up
- Trip history and fare tracking
- Driver trip management (start/end)
- Admin dashboard with KPIs, fleet status, 7-day reports
- Smart card freeze/unfreeze functionality
- Notifications system (create + mark as read)

---
## 3. GAP ANALYSIS - WHAT'S MISSING ⚠️

### 3.1 Critical Gaps for MVP Completion

| Feature | Status | Notes |
|---------|--------|-------|
| **QR Code Payment Flow** | ❌ Partial | Backend has `/api/payments/qr` not implemented. Frontend has ScanPay page but no QR generation/validation logic. |
| **Boarding/Alighting Events** | ❌ Missing | No mechanism to record passenger boarding/alighting. Occupancy is simulated, not based on actual events. |
| **Smart Card Integration** | ⚠️ Limited | Only freeze/unfreeze implemented. No actual NFC/smart card binding, QR verification via card, or card status checking beyond the frozen flag. |
| **Occupancy Calculation** | ❌ Inconsistent | Current occupancy is random simulation in backend. Real calculation based on board/alight events not implemented. |
| **QR Token Management** | ❌ Missing | No secure QR token generation, single-use validation, or time-limited tokens. |
| **Wallet Transaction Safety** | ⚠️ Partial | Top-up and fare deduction exist, but no atomic consistency guarantees for concurrent access, and no duplicate payment prevention. |
| **Admin CRUD Operations** | ❌ Missing | Only read-only dashboard views. No create/update/delete for users, vehicles, drivers, routes, fares. |
| **Passenger Profile Management** | ⚠️ Limited | Account page exists but lacks edit profile, change password, notification settings. |
| **Driver Profile & Assignment** | ⚠️ Partial | Drivers can view assigned vehicle/trip, but no vehicle assignment flow, no license verification, no trip history per driver. |
| **Route Fare Management** | ❌ Missing | Admin can view reports but cannot set/modify fares. Fare is hardcoded per route in seed data. |
| **Trip Purpose & Events** | ❌ Missing | No distinct event types (boarding, alighting, payment confirmation) in trip flow. |
| **Offline/Disconnection Handling** | ❌ Missing | No strategy for GPS signal loss, no last-known-position preservation logic. |
| **Error Handling & Validation** | ⚠️ Inconsistent | Some endpoints have validation, others rely on DB constraints. Frontend validation varies. |

### 3.2 UI/UX Gaps
- **Onboarding flow** not connected to registration
- **Scan & Pay** page exists but lacks QR code generation logic
- **Top-up** page missing (only menu link in wallet)
- **Smart Card** page exists but only shows freeze status
- **Trip creation** flow not clearly defined in passenger app
- **Admin CRUD interfaces** completely absent
- **Empty/Loading/Error states** inconsistent across pages
- **Accessibility** improvements needed (aria labels, focus management)

### 3.3 Architecture Gaps
- **No API documentation** beyond the simple api.md file
- **No database ERD** visual diagram provided
- **No data dictionary** explaining each column and relationship
- **No integration tests** between frontend and backend
- **Environment variable management** basic (only JWT_SECRET and PORT)
- **No deployment documentation** for production setup
- **CORS** configured to allow all origins (`*`)
- **Rate limiting** not implemented
- **Input sanitization** inconsistent across routes

---
## 4. RECOMMENDED MVP SCOPE - CAN DELIVER BY 1 December 2026 ✅

Given 6 days remaining (26 Nov – 1 Dec), focus on stabilizing and completing these **core MVP functions**:

### Priority 1 - Already Working (Keep as-is)
- User auth (login/register/me)
- Route browsing with stations
- Simulated live tracking + ETA
- Wallet balance + top-up
- Trip history
- Driver trip start/end
- Admin overview + live fleet + reports
- Bilingual support

### Priority 2 - Complete These Critical Functions
1. **QR Code Payment System**
   - Generate secure, single-use QR tokens backend
   - Frontend: display QR code that updates every 30s
   - Validate QR token when "scanning" at bus
   - Deduct fare from wallet atomically
   - Record trip and notify user

2. **Boarding/Alighting Event System**
   - Add `ride_events` table or extend trips table
   - Driver/ passenger can log boarding/alighting
   - Real occupancy calculation: `capacity - passengers_remaining`
   - Update live tracking occupancy based on events

3. **Smart Card Enhancement**
   - Complete the card profile page (balance, status, last4)
   - Add card binding/unbinding flow (simulated)
   - Block payments when card is frozen
   - Add unfreeze functionality UI

4. **Admin CRUD Minimal**
   - Vehicle fare management (update route fares)
   - Driver status management (active/suspended)
   - Basic user search/view in admin panel

5. **Trip Purpose & Payment Flow**
   - Clear flow: Select route → View buses → Scan QR → Pay → Board → Log events → End trip
   - Add "Scan and Pay" integration from Home screen
   - Receipt generation with reference number

### Priority 3 - Can Defer to Future
- Real GPS integration (replace simulator with device GPS)
- NFC/smart card real hardware integration
- Advanced ETA predictive algorithms
- CSV export from reports
- Dark mode theme
- Comprehensive accessibility audit
- Performance optimization
- Unit/integration test suite

---
## 5. TECHNICAL DEBT & REFACTORING NEEDED

1. **Database schema** missing several tables from the requirement list:
   - `qr_tokens` table not in schema
   - `ride_payments` table not in schema  
   - `occupancy_snapshots` table not in schema
   - `route_fares` table not in schema (fare is on routes table, which is acceptable)

2. **API consistency issues**:
   - Some routes have role middleware, others don't
   - Role checks vary: some use `['admin']`, some `['passenger']`, some `['driver']`, some no check
   - Error responses inconsistent format

3. **Frontend-backend mismatches**:
   - `/api/payments/qr` endpoint not implemented but referenced in routes
   - QR code generation logic missing
   - Smart card pages exist but lack backend API support

4. **Security improvements needed**:
   - Environment variables not consistently used
   - No rate limiting on auth endpoints
   - CORS open to all origins
   - Password hashing uses scrypt (good) but key management needs review

---
## 6. TEAM ROLE CLARIFICATION

Based on code review, current roles are:

| Member | Current Evidence | Recommended Focus |
|--------|-----------------|-------------------|
| **Ehab Mahmoud** | Team Leader, Frontend + DB Developer | Backend API consolidation, DB schema fixes, API documentation |
| **Mariam Hosny** | Frontend + DevOps | Frontend refinements, deployment pipeline, environment config |
| **Yusif Hamdi** | Frontend + UI/UX Designer | UI/UX improvements, design system, accessibility, component library |
| **Merola Ehab** | Role not confirmed | Should focus on **Backend API completion** or **Testing & Integration** |
| **Marina Magdy** | Role not confirmed | Should focus on **Testing, QA, and Demo Scenario** |

**Recommendation**: Assign Merola to backend API completion tasks (QR token system, ride events, occupancy calculation). Assign Marina to testing, demo scenario preparation, and integration validation.

---
## 7. IMMEDIATE ACTION ITEMS (Next 6 Days)

### Day 1-2 (26-27 Nov): Critical Fixes
- [ ] Fix API role middleware consistency
- [ ] Implement QR token generation and validation endpoints
- [ ] Add ride_events tracking for boarding/alighting
- [ ] Update occupancy calculation to use event data
- [ ] Fix CORS and security headers

### Day 3-4 (28-29 Nov): Frontend Integration
- [ ] Complete QR code scanning flow in passenger app
- [ ] Integrate smart card profile with backend
- [ ] Add "Scan and Pay" button to Home screen
- [ ] Implement admin vehicle fare update
- [ ] Polish bilingual UI/UX

### Day 5 (30 Nov): Testing & Integration
- [ ] End-to-end demo flow testing
- [ ] Fix any broken API endpoints
- [ ] Validate database schema migrations
- [ ] Prepare demo data and scenarios

### Day 6 (1 Dec): Finalization
- [ ] Stabilize the running system
- [ ] Prepare project documentation
- [ ] Create presentation slides
- [ ] Final demo run-through

---
## 8. RISK MITIGATION

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| QR payment flow not completed in time | Medium | High | Focus on simple token-based payment, not full gateway integration |
| Occupancy calculation wrong | Medium | Medium | Use simulated events, clearly mark as "simulated" in demo |
| Admin CRUD not done | High | Medium | Defer to post-delivery; provide read-only dashboard for presentation |
| Demo data inconsistencies | Medium | High | Seed consistent data, document what's simulated vs real |
| Time overrun | High | High | Prioritize: Auth + Routes + Tracking + Wallet + QR Payment only |

---
## 9. CONCLUSION

The Mowasalaty project has a **solid foundation** with working authentication, routing, tracking, and wallet systems. The remaining 6 days should focus on **completing the QR payment flow**, **implementing boarding/alighting event tracking**, and **enhancing the admin dashboard** with minimal CRUD. The system can demonstrate a complete passenger-driver-admin workflow even with simulated GPS data, as long as the core flows (login → search route → view live buses → QR pay → track trip → admin overview) work end-to-end.

The team should prioritize **stability over features** for the final delivery, ensuring the existing code works reliably rather than adding untested new functionality.