# Demo script (about 7 minutes)

Start: `cd backend && npm start`, then `cd frontend && npm run dev`. Open three browser windows.

1. **Problem and idea (1 min)** – long waits, cash fares, no live info. Mowasalaty: live tracking + smart wallet + Scan & Pay.
2. **Passenger app (3 min)** – login `01000000001 / pass1234`
   - Home: pick route 41, show buses moving live and the ETA changing.
   - Track my bus → upcoming buses with occupancy.
   - Wallet → Top up 100 EGP → balance and notification update.
   - Scan and pay → choose a bus → receipt. Show Trips and Notifications.
   - Smart card → freeze → try to pay (blocked) → unfreeze.
   - Account → switch to Arabic (RTL) and dark mode.
3. **Driver app (1 min)** – `/driver/login`, `01000000002 / driver123`: dashboard → pre-trip checks → start trip → end trip summary.
4. **Admin dashboard (2 min)** – `/login`, `01000000000 / admin123`: Overview KPIs (the payment you just made is already counted), Live fleet map, Payments ledger, Reports + CSV export.
5. **Tech (30 s)** – React + Vite, Node REST API, SQLite, simulated GPS, JWT auth, bilingual RTL.

Likely questions: real GPS (replace simulator with device location posts), real payments (gateway behind /wallet/topup), scaling (swap SQLite for PostgreSQL, same SQL).
