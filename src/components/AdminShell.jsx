import { NavLink, Outlet } from 'react-router-dom'
import { ClipboardList, LayoutDashboard, MenuSquare, ReceiptText } from 'lucide-react'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/admin/menus', label: 'Menu', icon: MenuSquare },
  { to: '/admin/reports', label: 'Laporan', icon: ReceiptText },
]

export default function AdminShell() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white md:inset-y-0 md:left-0 md:right-auto md:w-64 md:border-r md:border-t-0">
        <div className="hidden border-b border-slate-200 p-5 md:block">
          <p className="text-sm font-semibold text-[#176b4d]">Bakso Kalijogo</p>
          <h1 className="text-xl font-bold">POS Admin</h1>
        </div>
        <nav className="grid grid-cols-4 gap-1 p-2 md:grid-cols-1 md:p-4">
          {links.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-center gap-2 rounded-md px-3 py-3 text-xs font-medium md:justify-start md:text-sm ${
                    isActive ? 'bg-[#176b4d] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>
      <main className="pb-24 md:ml-64 md:pb-0">
        <Outlet />
      </main>
    </div>
  )
}
