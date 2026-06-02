import { Outlet } from 'react-router-dom'
import { UtensilsCrossed } from 'lucide-react'
import { restaurantProfile } from '../data.js'

export default function QrShell() {
  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--text)]">
      <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--page)]/95 px-4 py-3 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2 font-black text-[#2f6b4f]">
            <UtensilsCrossed size={20} />
            <span className="text-lg tracking-tight">{restaurantProfile.name}</span>
          </div>
          <span className="rounded-full bg-[#eadfca] px-3 py-1 text-xs font-bold text-[#2f291f]">
            Menu Meja
          </span>
        </div>
      </header>
      <main className="pb-8">
        <Outlet />
      </main>
    </div>
  )
}
