import { Outlet } from 'react-router-dom'
import TabBar from '../components/ui/TabBar'

export default function PassengerLayout() {
  return (
    <div className="shell">
      <main className="page"><Outlet /></main>
      <TabBar />
    </div>
  )
}
