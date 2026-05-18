import { ShoppingCart } from 'lucide-react'
import logoUrl from '../../images/Logo.png'
import { restaurantProfile } from '../data.js'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 hidden border-b border-[#d8c8aa] bg-[#f4efe2]/95 backdrop-blur md:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className="flex items-center justify-center gap-2 font-bold text-[#2f6b4f] sm:justify-start">
          <img src={logoUrl} alt="" className="h-9 w-auto" />
          <span>{restaurantProfile.name}</span>
        </a>
        <nav className="flex items-center justify-end gap-4 text-sm font-medium">
          <a href="/#about" className="text-[#5f5649] hover:text-[#2f6b4f]">
            Profil
          </a>
          <a href="/#lokasi" className="text-[#5f5649] hover:text-[#2f6b4f]">
            Lokasi
          </a>
          <a href="/#menu" className="text-[#5f5649] hover:text-[#2f6b4f]">
            Menu
          </a>
          <a href="/#keranjang" className="flex items-center gap-1 text-[#5f5649] hover:text-[#2f6b4f]">
            <ShoppingCart size={16} />
            <span>Keranjang</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
