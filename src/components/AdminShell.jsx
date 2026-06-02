import { NavLink, Outlet } from 'react-router-dom'
import { ClipboardList, LayoutDashboard, LogOut, MenuSquare, QrCode, ReceiptText, Settings, Store } from 'lucide-react'
import { logoutAdmin } from '../services/adminAuth.js'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/admin/cashier', label: 'Kasir', icon: Store },
  { to: '/admin/menus', label: 'Menu', icon: MenuSquare },
  { to: '/admin/tables', label: 'QR Meja', icon: QrCode },
  { to: '/admin/reports', label: 'Laporan', icon: ReceiptText },
  { to: '/admin/settings', label: 'Setting', icon: Settings },
]

export default function AdminShell() {
  function handleLogout() {
    logoutAdmin()
    window.location.href = '/login'
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white md:inset-y-0 md:left-0 md:right-auto md:w-64 md:border-r md:border-t-0 print:hidden">
        <div className="hidden border-b border-slate-200 p-5 md:block">
          <p className="text-sm font-semibold text-[#176b4d]">Bakso Kalijogo</p>
          <h1 className="text-xl font-bold">POS Admin</h1>
        </div>
        <nav className="grid grid-cols-6 gap-1 p-2 md:grid-cols-1 md:p-4">
          {links.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-14 flex-col items-center justify-center gap-1 rounded-md px-2 py-2 text-[11px] font-bold md:min-h-0 md:flex-row md:justify-start md:gap-2 md:px-3 md:py-3 md:text-sm ${
                    isActive ? 'bg-[#176b4d] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-md px-2 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-50 md:mt-3 md:min-h-0 md:flex-row md:justify-start md:gap-2 md:px-3 md:py-3 md:text-sm"
          >
            <LogOut size={18} />
            <span>Keluar</span>
          </button>
        </nav>
      </aside>
      <main className="pb-28 md:ml-64 md:pb-0 print:m-0 print:p-0">
        <Outlet />
      </main>
    </div>
  )
}
