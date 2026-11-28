import { fileURLToPath } from 'node:url'
import { hash } from '../middleware/auth.js'

export function seed(db) {
  for (const t of ['runs', 'schedules', 'notifications', 'transactions', 'trips', 'drivers', 'vehicles', 'stations', 'routes', 'users']) db.exec(`DELETE FROM ${t}`)
  let s = 42
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const pick = (a) => a[Math.floor(rnd() * a.length)]
  const now = Date.now(), day = 864e5, midnight = new Date().setHours(0, 0, 0, 0)

  const R = [
    [1, '41', 'Ramses Station → Cairo University', 'محطة رمسيس ← جامعة القاهرة', 12, [['Ramses Station', 'محطة رمسيس', 30.0626, 31.2467], ['Tahrir Square', 'ميدان التحرير', 30.0444, 31.2357], ['Dokki', 'الدقي', 30.0383, 31.2125], ['Cairo University', 'جامعة القاهرة', 30.0259, 31.2085]]],
    [2, '12', 'Tahrir Square → Nasr City', 'ميدان التحرير ← مدينة نصر', 10, [['Tahrir Square', 'ميدان التحرير', 30.0444, 31.2357], ['Abbasia', 'العباسية', 30.0731, 31.283], ['Abbas El Akkad', 'عباس العقاد', 30.0626, 31.3425], ['Makram Ebeid', 'مكرم عبيد', 30.0586, 31.3601]]],
    [3, '77', 'Giza Square → Heliopolis', 'ميدان الجيزة ← مصر الجديدة', 14, [['Giza Square', 'ميدان الجيزة', 30.0131, 31.2089], ['Mohandessin', 'المهندسين', 30.056, 31.201], ['Zamalek', 'الزمالك', 30.0609, 31.2193], ['Heliopolis', 'مصر الجديدة', 30.0911, 31.3225]]],
  ]
  const insR = db.prepare('INSERT INTO routes(id,code,name_en,name_ar,fare) VALUES(?,?,?,?,?)')
  const insS = db.prepare('INSERT INTO stations(route_id,seq,name_en,name_ar,lat,lng) VALUES(?,?,?,?,?,?)')
  R.forEach(([id, code, en, ar, fare, st]) => { insR.run(id, code, en, ar, fare); st.forEach((x, i) => insS.run(id, i, ...x)) })

  const V = [[1, 'AS-104', 1, 'active'], [2, 'AS-105', 1, 'active'], [3, 'AS-106', 1, 'active'], [4, 'BN-201', 2, 'active'], [5, 'BN-202', 2, 'active'], [6, 'BN-203', 2, 'maintenance'], [7, 'CG-301', 3, 'active'], [8, 'CG-302', 3, 'active']]
  V.forEach(([id, code, rt, st]) => db.prepare('INSERT INTO vehicles(id,code,plate,route_id,capacity,status) VALUES(?,?,?,?,48,?)').run(id, code, `${pick(['أ ب ج', 'س ص ع', 'م ن ه'])} ${1000 + Math.floor(rnd() * 8999)}`, rt, st))

  const U = db.prepare('INSERT INTO users(id,name,phone,email,password_hash,role,balance,card_last4,created_at) VALUES(?,?,?,?,?,?,?,?,?)')
  const pPass = hash('pass1234'), dPass = hash('driver123')
  U.run(1, 'Sara Mahmoud', '01000000000', null, hash('admin123'), 'admin', 0, null, now)
  U.run(2, 'Ahmed Hassan', '01000000001', null, pPass, 'passenger', 150, '4827', now - 30 * day)
  const DN = ['Mahmoud Ali', 'Hassan Ibrahim', 'Omar Said', 'Khaled Nabil', 'Youssef Adel', 'Tarek Fathy']
  const DV = [1, 2, 3, 4, 5, 7]
  DN.forEach((n, i) => {
    U.run(3 + i, n, `0100000000${2 + i}`.slice(0, 11), null, dPass, 'driver', 0, null, now - 90 * day)
    db.prepare('INSERT INTO drivers(id,user_id,vehicle_id,license) VALUES(?,?,?,?)').run(i + 1, 3 + i, DV[i], `DL-${48000 + i * 37}`)
  })
  const FN = ['Mohamed', 'Ali', 'Mostafa', 'Nour', 'Salma', 'Mariam', 'Hania', 'Karim', 'Yara', 'Ziad', 'Laila', 'Adam'], LN = ['Hassan', 'Ibrahim', 'Samir', 'Farouk', 'Gamal', 'Mansour', 'Khalil', 'Youssef']
  for (let id = 9; id <= 40; id++) U.run(id, `${pick(FN)} ${pick(LN)}`, `0101${String(1000000 + id * 137).slice(-7)}`, null, pPass, 'passenger', Math.round(rnd() * 200), String(1000 + Math.floor(rnd() * 8999)), now - Math.floor(rnd() * 60) * day)

  const fare = { 1: 12, 2: 10, 3: 14 }, active = V.filter((v) => v[3] === 'active')
  const T = db.prepare('INSERT INTO trips(passenger_id,route_id,vehicle_id,fare,method,ref,created_at) VALUES(?,?,?,?,?,?,?)')
  const X = db.prepare('INSERT INTO transactions(user_id,type,amount,ref,created_at) VALUES(?,?,?,?,?)')
  db.exec('BEGIN')
  for (let d = 0; d < 7; d++) {
    const n = 70 + Math.floor(rnd() * 40)
    for (let i = 0; i < n; i++) {
      const v = pick(active), at = d === 0 ? midnight + rnd() * (now - midnight) : midnight - d * day + (6 + rnd() * 16) * 36e5
      const uid = 2 + Math.floor(rnd() * 39), ref = 'MW-' + Math.floor(1e5 + rnd() * 9e5)
      T.run(uid, v[2], v[0], fare[v[2]], rnd() < 0.7 ? 'wallet' : 'card', ref, Math.round(at))
      X.run(uid, 'fare', fare[v[2]], ref, Math.round(at))
    }
  }
  for (let i = 0; i < 30; i++) X.run(2 + Math.floor(rnd() * 39), 'topup', pick([50, 100, 200]), 'TP-' + Math.floor(1e5 + rnd() * 9e5), now - Math.floor(rnd() * 6 * day))
  db.exec('COMMIT')

  const N = db.prepare('INSERT INTO notifications(user_id,title,body,created_at) VALUES(?,?,?,?)')
  N.run(2, 'Your bus is arriving', 'Bus AS-104 is about 4 minutes from your stop.', now - 6e5)
  N.run(2, 'Wallet top-up successful', 'EGP 100.00 was added to your wallet.', now - 2 * day)
  N.run(2, 'Welcome to Mowasalaty', 'Scan a bus code to pay your first fare.', now - 30 * day)

  const SC = db.prepare('INSERT INTO schedules(route_id,vehicle_id,departure,status) VALUES(?,?,?,?)')
  R.forEach(([rid]) => { const vs = active.filter((v) => v[2] === rid); ['06:00', '06:30', '07:00', '07:30', '08:00', '08:30'].forEach((t, i) => SC.run(rid, vs[i % vs.length][0], t, rnd() < 0.15 ? 'delayed' : 'on_time')) })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { db } = await import('../config/db.js')
  
  // Create companies (2 transport + 1 tourism)
  const transportCompanies = ['Cairo Transport', 'Alexandria Shuttle'];
  const tourismCompanies = ['Desert Safari Tours'];
  const allCompanies = [...transportCompanies, ...tourismCompanies];
  
  allCompanies.forEach((name, i) => {
    const companyType = i < 2 ? 'transport' : 'tourism';
    db.prepare('INSERT INTO companies(id,name,type,status,commission) VALUES(?,?,?,?,?)')
      .run(i + 1, name, companyType, 'active', 10.0);
  });
  
  // Create company_users linking existing users to companies
  // Passenger user (id=2) → Cairo Transport company
  // Driver user (id=3) → Alexandria Shuttle company
  db.prepare('INSERT INTO company_users(company_id,user_id,role,status,joined_at) VALUES(?,?,?,?,?)')
    .run(1, 2, 'passenger', 'active', Date.now());
  db.prepare('INSERT INTO company_users(company_id,user_id,role,status,joined_at) VALUES(?,?,?,?,?)')
    .run(2, 3, 'driver', 'active', Date.now());
  
  // Add company_id to some existing users (optional scoping)
  // User id=1 (admin) has no company (null)
  // User id=2 (passerger) already assigned to company 1 above
  // User id=3 (driver) already assigned to company 2 above
  // Remaining users (id>=4) will have company_id = null (legacy users)
  
  console.log('Database seeded. Logins: admin 01000000000 / admin123 · passenger 01000000001 / pass1234 · driver 01000000002 / driver123');
  console.log('Companies created: Cairo Transport, Alexandria Shuttle, Desert Safari Tours');
  console.log('Company users: passenger->Cairo Transport, driver->Alexandria Shuttle');
}
