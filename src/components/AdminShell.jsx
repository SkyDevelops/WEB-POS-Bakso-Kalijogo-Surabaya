import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ClipboardList, LayoutDashboard, LogOut, MenuSquare, MoreHorizontal, QrCode, ReceiptText, Settings, Store, X } from 'lucide-react'
import { logoutAdmin } from '../services/adminAuth.js'

// Menu utama di bottom bar (5 item)
const mainLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/admin/cashier', label: 'Kasir', icon: Store },
  { to: '/admin/menus', label: 'Menu', icon: MenuSquare },
]

// Menu tambahan di sidebar desktop
const allLinks = [
  ...mainLinks,
  { to: '/admin/tables', label: 'QR Meja', icon: QrCode },
  { to: '/admin/reports', label: 'Laporan', icon: ReceiptText },
  { to: '/admin/settings', label: 'Setting', icon: Settings },
]

// Menu yang ada di popup "Lainnya" (mobile only)
const moreLinks = [
  { to: '/admin/tables', label: 'QR Meja', icon: QrCode },
  { to: '/admin/reports', label: 'Laporan', icon: ReceiptText },
]

export default function AdminShell() {
  const [showMore, setShowMore] = useState(false)
  const location = useLocation()

  function handleLogout() {
    logoutAdmin()
    window.location.href = '/login'
  }

  // Cek apakah halaman saat ini ada di "more links"
  const isMoreActive = moreLinks.some((l) => location.pathname.startsWith(l.to)) ||
    location.pathname.startsWith('/admin/settings')

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ── Sidebar Desktop ── */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex print:hidden">
        <div className="border-b border-slate-200 p-5">
          <p className="text-sm font-semibold text-[#176b4d]">Bakso Kalijogo</p>
          <h1 className="text-xl font-bold">POS Admin</h1>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-4">
          {allLinks.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-md px-3 py-3 text-sm font-bold ${
                    isActive ? 'bg-[#176b4d] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
          <div className="mt-auto border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-sm font-bold text-rose-600 hover:bg-rose-50"
            >
              <LogOut size={18} />
              <span>Keluar</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* ── Bottom Nav Mobile ── */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200 bg-white md:hidden print:hidden">
        {mainLinks.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-[#176b4d]' : 'text-slate-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${isActive ? 'bg-[#eaf4ef]' : ''}`}>
                    <Icon size={18} />
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}

        {/* Tombol "Lainnya" */}
        <button
          type="button"
          onClick={() => setShowMore(true)}
          className={`flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold transition-colors ${
            isMoreActive ? 'text-[#176b4d]' : 'text-slate-500'
          }`}
        >
          <span className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${isMoreActive ? 'bg-[#eaf4ef]' : ''}`}>
            <MoreHorizontal size={18} />
          </span>
          <span>Lainnya</span>
        </button>
      </nav>

      {/* ── Popup Sheet "Lainnya" ── */}
      {showMore && (
        <div className="fixed inset-0 z-30 md:hidden" onClick={() => setShowMore(false)}>
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          {/* Sheet */}
          <div
            className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white p-4 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle */}
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200" />

            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-500">Menu Lainnya</p>
              <button onClick={() => setShowMore(false)} className="rounded-full p-1 hover:bg-slate-100">
                <X size={16} className="text-slate-500" />
              </button>
            </div>

            {/* More links */}
            <div className="mb-3 grid grid-cols-4 gap-2">
              {moreLinks.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname.startsWith(item.to)
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setShowMore(false)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl p-3 text-[11px] font-semibold transition-colors ${
                      isActive ? 'bg-[#176b4d] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}

              {/* Setting */}
              <NavLink
                to="/admin/settings"
                onClick={() => setShowMore(false)}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1.5 rounded-xl p-3 text-[11px] font-semibold transition-colors ${
                    isActive ? 'bg-[#176b4d] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Settings size={20} />
                <span>Setting</span>
              </NavLink>
            </div>

            {/* Divider */}
            <div className="my-3 border-t border-slate-100" />

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600 hover:bg-rose-100"
            >
              <LogOut size={18} />
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Main Content ── */}
      <main className="pb-20 md:ml-64 md:pb-0 print:m-0 print:p-0">
        <Outlet />
      </main>
    </div>
  )
}
