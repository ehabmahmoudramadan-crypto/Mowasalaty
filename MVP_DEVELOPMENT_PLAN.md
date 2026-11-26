# Mowasalaty - MVP Development Plan
**Date:** 26 November 2026
**Target Delivery:** 1 December 2026 (6 days)
**Current Status:** Foundation working, QR payment + ride events partially implemented

---
## MVP Scope - Minimum Viable Product

The MVP must demonstrate a complete passenger-driver-admin workflow with these core functions:

### 1. Authentication & Onboarding
- [x] User registration (phone-based, role assignment)
- [x] User login with JWT
- [x] Role-based access (passenger/driver/admin)
- [x] Session persistence via localStorage

### 2. Route & Network Browsing
- [x] List all routes with codes and names (both languages)
- [x] View route stations with positions
- [x] Search/filter routes

### 3. Live GPS Tracking (Simulated)
- [x] Vehicle positions on map
- [x] ETA to stations
- [x] Polling every 3 seconds
- [x] Occupancy display (simulated)

### 4. Smart Wallet
- [x] View balance
- [x] Top-up with amount validation (10-1000 EGP)
- [x] Transaction history (last 30)
- [x] Card freeze/unfreeze

### 5. QR Code Payment (NEW - Critical for MVP)
- [x] Generate QR token per selected bus (5-minute validity)
- [x] Display QR code that updates
- [x] Validate QR token and deduct fare atomically
- [x] Create trip record with QR method
- [x] Create transaction record
- [x] Log boarding ride event
- [x] Update wallet balance
- [x] Show receipt/confirmation

### 6. Trip History
- [x] Passenger trip history
- [x] Fare display per trip
- [x] Route and vehicle info per trip

### 7. Driver Trip Management
- [x] Driver login
- [x] View assigned vehicle and route
- [x] Start trip (creates run record)
- [x] End trip (returns duration, passenger count, revenue)
- [x] Current occupancy from ride events

### 8. Admin Dashboard (Read-only for MVP)
- [x] Overview KPIs (trips today, revenue, active vehicles, passengers total)
- [x] Live fleet map with occupancy
- [x] 7-day revenue reports
- [x] Per-route revenue reports
- [x] Payments ledger

---
## Day-by-Day Plan (6 Days: 26 Nov - 1 Dec)

### Day 1 - Tuesday (26 Nov): Foundation & QR System
**Goals:**
- Fix database schema (add qr_tokens, ride_events tables) ✅
- Implement QR token generation API ✅
- Implement QR validation & payment API ✅
- Update trips pay route to log ride events ✅
- Update ScanPay frontend component ✅
- **Deliverable:** QR payment flow works end-to-end

**Tasks:**
1. Apply schema migrations (qr_tokens, ride_events) ✅
2. Test QR token generation via Postman/curl
3. Test QR validation and wallet deduction
4. Update frontend ScanPay to use new API
5. Verify balance updates correctly

**Success Criteria:**
- Passenger can select a bus → get QR token → display QR → validate QR → wallet deducted → trip recorded

---
### Day 2 - Wednesday (27 Nov): Occupancy & Ride Events
**Goals:**
- Ensure ride events are logged correctly when trips are paid
- Update driver dashboard to show real occupancy from events
- Update live simulator to use real occupancy when events exist
- Fix any schema issues

**Tasks:**
1. Test trip payment flow and verify ride_events are created
2. Test driver me endpoint shows correct occupancy
3. Test live fleet shows updated occupancy
4. Fix any SQL issues in the new tables

**Success Criteria:**
- When a passenger pays for a trip, a ride_event 'board' is logged
- Driver dashboard shows current passenger count from events
- Live tracking shows updated occupancy based on events

---
### Day 3 - Thursday (28 Nov): Driver & Admin Polish
**Goals:**
- Complete driver dashboard with proper occupancy
- Ensure admin live fleet shows correct data
- Fix any role-based access issues
- Polish bilingual UI

**Tasks:**
1. Test driver login and me endpoint
2. Test admin overview and live fleet
3. Fix any CORS or security issues
4. Ensure Arabic UI is correct across all pages

**Success Criteria:**
- Driver can login, see vehicle, start/end trip
- Admin can view overview, live fleet, reports
- All UIs work in both English and Arabic

---
### Day 4 - Friday (29 Nov): Integration & Bug Fixes
**Goals:**
- End-to-end flow testing
- Fix any broken API endpoints
- Ensure all pages load correctly
- Performance optimization

**Tasks:**
1. Run complete demo flow: login → find bus → QR pay → view trip history
2. Test all role-based accesses (passenger, driver, admin)
3. Fix any 401/403 errors
4. Optimize database queries if needed

**Success Criteria:**
- All core flows work without errors
- No console errors in frontend or backend
- Reasonable performance (pages load in < 2 seconds)

---
### Day 5 - Saturday (30 Nov): Testing & QA
**Goals:**
- Comprehensive testing of all features
- Prepare demo scenario
- Create test cases
- Documentation review

**Tasks:**
1. Create test scenarios for each user role
2. Test edge cases (expired QR, insufficient balance, frozen card)
3. Review all API documentation
4. Prepare project README and setup instructions

**Success Criteria:**
- All test scenarios pass
- Documentation is complete and accurate
- Demo scenario is ready

---
### Day 6 - Sunday (1 Dec): Finalization & Delivery
**Goals:**
- Stabilize the system
- Final demo run-through
- Package deliverables
- Submit final project

**Tasks:**
1. Final system test with all three roles
2. Prepare presentation slides
3. Package project documentation
4. Submit final delivery

**Success Criteria:**
- System runs stably
- Demo scenario works from start to finish
- All deliverables packaged

---
## Risk Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| QR payment flow has bugs | Medium | High | Test thoroughly on Day 1-2, have fallback to wallet payment |
| Occupancy calculation wrong | Medium | Medium | Use simulated fallback when no events exist |
| Database schema migration fails | Low | High | Backup database before migration, test on fresh DB |
| Arabic UI has issues | Medium | Medium | Test all pages in Arabic mode, fix direction issues |
| Time overrun | High | High | Focus on MUST have only, defer nice-to-have |

---
## Rollback Plan

If critical issues are found:
1. Revert schema changes (drop qr_tokens, ride_events tables)
2. Revert trips.js pay route to original version
3. Revert ScanPay to original QR code display
4. Revert driver.js occupancy to simulated only
5. System reverts to previous working state

---
## Database Migration Script

Run these SQL commands on the existing database to add new tables:

```sql
-- Create qr_tokens table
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
  FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
  FOREIGN KEY (passenger_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  UNIQUE(trip_id, used),
  CHECK(used IN (0,1)),
  CHECK(expires_at > created_at)
);

-- Create ride_events table
CREATE TABLE IF NOT EXISTS ride_events(
  id INTEGER PRIMARY KEY,
  trip_id INTEGER NOT NULL,
  passenger_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  seat_number INTEGER,
  FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
  FOREIGN KEY (passenger_id) REFERENCES users(id) ON DELETE CASCADE,
  CHECK(event_type IN ('board', 'alight'))
);
```

Then restart the backend server to reload the schema.