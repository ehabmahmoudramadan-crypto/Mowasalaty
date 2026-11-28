# Mowasalaty - Demo Scenario for DEPI Final Presentation
**Presentation Date:** 7 December 2026  
**Demo Date:** 1 December 2026  
**Prepared by:** Team Infinity

---
## DEMO SCENARIO: Passenger Journey End-to-End

### Scenario Overview
Demonstrate a complete passenger journey from trip search to QR ticket generation and tracking.

### Pre-conditions
- Backend API running on http://localhost:4000/api
- Frontend running on http://localhost:5173
- Demo data loaded (3 companies, 10+ trips, seed data)
- User authenticated as passenger

### Step-by-Step Flow

#### Step 1: Passenger Login
- **Action:** Passenger logs in with credentials
- **Credentials:** Phone: 01000000001, Password: pass1234
- **Expected Result:** JWT token issued, user role = passenger, redirected to home
- **Demo Note:** Show login screen → enter phone → enter password → "Login successful"

#### Step 2: Search Trips Across Companies
- **Action:** Passenger opens home page and searches for trips
- **Search Parameters:** 
  - Origin: "Cairo" (or select from route codes: 41, 12, 77)
  - Destination: "University" (or select destination route names)
  - Date: Today's date
  - Passengers: 1
- **Expected Result:** List of trips from multiple companies displayed with:
  - Route code and name (Arabic/English)
  - Vehicle code and capacity
  - Available seats (capacity - booked seats)
  - Fare amount
  - Company name
- **Demo Data:** 
  - Company 1: "Cairo Transport" (transport type) - Route 41
  - Company 2: "Alexandria Shuttle" (transport type) - Route 12
  - Company 3: "Desert Safari Tours" (tourism type) - Package trips

#### Step 3: Select Trip and Seat Selection
- **Action:** Passenger selects a trip from the search results
- **Trip Selection:** Passenger chooses trip with available seats
- **Seat Selection:** 
  - For seat-based trips: Passenger selects specific seats (1-4 seats)
  - For capacity-based trips: Passenger selects number of seats
- **Hold Creation:** System creates a 30-minute seat hold
- **Expected Result:** 
  - Hold ID generated
  - Seats reserved (shown as "HELD" status)
  - Expiry time displayed (30 minutes from now)
  - Confirmation message: "Seat hold created. Complete payment within 30 minutes."

#### Step 4: Demo Payment Confirmation
- **Action:** Passenger confirms the booking (simulated payment)
- **Payment Method:** Demo payment provider / wallet
- **Amount:** Total fare = seatCount × trip.fare
- **Expected Result:**
  - Wallet balance deducted (demo: always succeeds for confirmed booking)
  - Booking status changed from "HOLD" to "CONFIRMED"
  - Seat holds changed from "HELD" to "CONFIRMED"
  - Transaction record created (type: "payment")
  - Notification shown: "Booking confirmed - EGP X.XX paid"
  - QR ticket generated automatically

#### Step 5: QR Ticket Generation and Display
- **Action:** System generates unique QR ticket after successful booking
- **QR Ticket Details:**
  - Unique QR reference (e.g., "QR-1234567")
  - 24-hour validity period
  - Linked to the confirmed booking
  - Contains: trip info, seat numbers, fare, company
- **Expected Result:** 
  - QR code displayed on screen with reference number
  - "Scan this QR code at the bus boarding point" message
  - Ticket download option
  - Expiry time countdown

#### Step 6: View Booking & Trip History
- **Action:** Passenger views their bookings and trip history
- **Expected Result:** 
  - Booking shows status: "CONFIRMED"
  - QR ticket reference visible
  - Trip details: route, vehicle, date, fare
  - Transaction history shows the payment
  - Option to cancel if needed

#### Step 7: Driver Trip Validation (Optional Demo)
- **Action:** Driver validates the QR ticket
- **Expected Result:** 
  - Driver sees booking in their dashboard
  - Can record "board" event for the passenger
  - Occupancy updated from ride events
  - Passenger count incremented

#### Step 8: Live Tracking (Optional)
- **Action:** Passenger views active trip on map
- **Expected Result:** 
  - Vehicle position shown on simulated GPS
  - ETA to passenger's stop
  - Occupancy displayed (based on ride events)
  - Route path shown on map

---
## ALTERNATE SCENARIO: Company Admin Journey

### Step 1: Company Onboarding
- Platform admin approves new company
- Company admin logs in with new credentials
- Company manages own vehicles, drivers, trips

### Step 2: Company Admin Publishes Trip
- Company admin creates trip with schedule
- Sets fare, capacity, seat layout
- Trip becomes visible to passengers

### Step 3: Company Admin Views Metrics
- Dashboard shows: bookings, revenue, occupancy, cancellations
- Only own company's records visible (data isolation verified)

---
## DEMO SCENARIO: Platform Admin Journey

### Step 1: Approve New Company
- Platform admin views pending companies
- Clicks "Approve" on company application
- Company becomes active, can manage own resources

### Step 2: View Aggregate Metrics
- Dashboard shows total bookings across all companies
- Revenue totals by company
- Commission calculations
- Suspend/activate companies/trips as needed

### Step 3: View Audit Logs
- System logs all critical actions (bookings, payments, company changes)
- Admin can review audit trail for compliance

---
## CRITICAL DEMO TEST CASES (Must Pass)

### T1: Passenger can complete full journey
- [ ] Login as passenger
- [ ] Search trips from multiple companies
- [ ] Select trip and seats
- [ ] Create booking hold
- [ ] Confirm demo payment
- [ ] Receive QR ticket
- [ ] View booking in history

### T2: Concurrency protection (second user cannot book same seat)
- [ ] Two passengers attempt to book same seat
- [ ] Only first booking succeeds
- [ ] Second booking gets appropriate error (hold expired or no seats)

### T3: Company data isolation
- [ ] Company admin can only see own company's records
- [ ] Company admin cannot see other companies' bookings/trips/vehicles
- [ ] Verified via API role-based access

### T4: QR ticket validation
- [ ] QR ticket generated after booking
- [ ] QR ticket has unique reference
- [ ] QR ticket expires after 24 hours
- [ ] QR ticket cannot be reused after use

### T4: Demo payment works
- [ ] Wallet balance deducted on confirmed booking
- [ ] Transaction recorded in history
- [ ] Clearly labeled as "demo/simulated payment"
- [ ] No real payment gateway integration required

---
## TECHNICAL NOTES FOR DEMO

### Demo Data Labels (Important - Must Communicate):
- **All payment amounts:** Labeled as "demo/simulated payment"
- **GPS positions:** Labeled as "simulated GPS data"
- **Occupancy calculations:** Based on recorded ride events, may use fallback simulation
- **Company data:** Mock/demo company names and data for presentation purposes only

### Environment Requirements:
- Backend: Node.js 22.5+, SQLite database
- Frontend: React, Vite, with Arabic/English language toggle
- No external API keys required (all simulations local)
- Demo accounts pre-configured and documented

### Error Handling in Demo:
- All error messages user-friendly
- Loading states shown during API calls
- Empty states for no data found
- Clear error messages for expired holds, no seats, etc.

---
## PRESENTATION TIPS

1. **Start with the problem:** Transportation challenges (waiting, cash fares, no info)
2. **Demo live:** Preferably have system running and demonstrate actual flows
3. **Highlight key innovations:** QR tickets, company data isolation, multi-company search
4. **Address limitations openly:** "GPS is simulated", "Payment is demo-mode", "Companies are mock data"
5. **Focus on user value:** "Passenger can now compare 3 companies and book in one flow"
6. **Technical demo vs slides:** Balance between live demo (risky) and recorded demo (stable)

---
*This demo scenario is designed to be presentation-ready within the DEPI final delivery timeline of 1 December 2026.*