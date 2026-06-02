import { ShoppingCart } from 'lucide-react'
import logoUrl from '../../images/Logo.png'
import { restaurantProfile } from '../data.js'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 hidden border-b border-[var(--border)] bg-[var(--page)]/95 backdrop-blur md:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className="flex items-center justify-center gap-2 font-bold text-[var(--primary)] sm:justify-start">
          <img src={logoUrl} alt="" className="h-9 w-auto" />
          <span>{restaurantProfile.name}</span>
        </a>
        <nav className="flex items-center justify-end gap-4 text-sm font-medium">
          <a href="/#about" className="text-[var(--text-muted)] hover:text-[var(--primary)]">
            Profil
          </a>
          <a href="/#lokasi" className="text-[var(--text-muted)] hover:text-[var(--primary)]">
            Lokasi
          </a>
          <a href="/#menu" className="text-[var(--text-muted)] hover:text-[var(--primary)]">
            Menu
          </a>
          <a href="/#keranjang" className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--primary)]">
            <ShoppingCart size={16} />
            <span>Keranjang</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
