import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import MobileBottomNav from './MobileBottomNav.jsx'

export default function AppShell() {
  return (
    <div className="min-h-screen bg-[#f4efe2]">
      <Navbar />
      <main className="pb-20 md:pb-0">
        <Outlet />
      </main>
      <MobileBottomNav />
    </div>
  )
}
