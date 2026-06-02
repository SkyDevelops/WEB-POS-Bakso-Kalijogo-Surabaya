import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import MobileBottomNav from './MobileBottomNav.jsx'

export default function AppShell() {
  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--text)]">
      <Navbar />
      <main className="pb-32 md:pb-0">
        <Outlet />
      </main>
      <MobileBottomNav />
    </div>
  )
}
