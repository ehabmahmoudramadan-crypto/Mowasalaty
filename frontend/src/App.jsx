import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/store'
import { homeFor } from './lib/format'
import PassengerLayout from './layouts/PassengerLayout'
import DriverLayout from './layouts/DriverLayout'
import AdminLayout from './layouts/AdminLayout'
import Splash from './pages/auth/Splash'
import Onboarding from './pages/auth/Onboarding'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import VerifyOtp from './pages/auth/VerifyOtp'
import Home from './pages/passenger/Home'
import TrackBus from './pages/passenger/TrackBus'
import RouteStations from './pages/passenger/RouteStations'
import Wallet from './pages/passenger/Wallet'
import TopUp from './pages/passenger/TopUp'
import ScanPay from './pages/passenger/ScanPay'
import PaymentDone from './pages/passenger/PaymentDone'
import SmartCard from './pages/passenger/SmartCard'
import Trips from './pages/passenger/Trips'
import Notifications from './pages/passenger/Notifications'
import Account from './pages/passenger/Account'
import DriverLogin from './pages/driver/DriverLogin'
import DriverHome from './pages/driver/DriverHome'
import PreTrip from './pages/driver/PreTrip'
import TripInProgress from './pages/driver/TripInProgress'
import TripDone from './pages/driver/TripDone'
import Overview from './pages/admin/Overview'
import Passengers from './pages/admin/Passengers'
import Drivers from './pages/admin/Drivers'
import Vehicles from './pages/admin/Vehicles'
import AdminRoutes from './pages/admin/Routes'
import Schedules from './pages/admin/Schedules'
import LiveFleet from './pages/admin/LiveFleet'
import Payments from './pages/admin/Payments'
import Reports from './pages/admin/Reports'
import TripSearch from './pages/passenger/TripSearch'
import BookingConfirm from './pages/passenger/BookingConfirm'

function Guard({ role, loginTo = '/login', children }) {
  const { token, user } = useAuth()
  if (!token || !user) return <Navigate to={loginTo} replace />
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify" element={<VerifyOtp />} />

      <Route path="/app" element={<Guard role="passenger"><PassengerLayout /></Guard>}>
        <Route index element={<Home />} />
        <Route path="search" element={<TripSearch />} />
        <Route path="booking-confirm" element={<BookingConfirm />} />
        <Route path="track" element={<TrackBus />} />
        <Route path="stations" element={<RouteStations />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="topup" element={<TopUp />} />
        <Route path="scan" element={<ScanPay />} />
        <Route path="done" element={<PaymentDone />} />
        <Route path="card" element={<SmartCard />} />
        <Route path="trips" element={<Trips />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="account" element={<Account />} />
      </Route>

      <Route path="/driver/login" element={<DriverLogin />} />
      <Route path="/driver" element={<Guard role="driver" loginTo="/driver/login"><DriverLayout /></Guard>}>
        <Route index element={<DriverHome />} />
        <Route path="pretrip" element={<PreTrip />} />
        <Route path="trip" element={<TripInProgress />} />
        <Route path="done" element={<TripDone />} />
      </Route>

      <Route path="/admin" element={<Guard role="admin"><AdminLayout /></Guard>}>
        <Route index element={<Overview />} />
        <Route path="passengers" element={<Passengers />} />
        <Route path="drivers" element={<Drivers />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="routes" element={<AdminRoutes />} />
        <Route path="schedules" element={<Schedules />} />
        <Route path="live" element={<LiveFleet />} />
        <Route path="payments" element={<Payments />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}