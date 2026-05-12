import { ShoppingCart } from 'lucide-react'
import logoUrl from '../../images/Logo.png'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 hidden border-b border-black/10 bg-[#fff9f0]/95 backdrop-blur md:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className="flex items-center justify-center gap-2 font-bold text-[#176b4d] sm:justify-start">
          <img src={logoUrl} alt="" className="h-9 w-auto" />
          <span>Bakso Kalijogo</span>
        </a>
        <nav className="flex items-center justify-end gap-4 text-sm font-medium">
          <a href="/#about" className="text-slate-700 hover:text-[#176b4d]">
            About
          </a>
          <a href="/#lokasi" className="text-slate-700 hover:text-[#176b4d]">
            Lokasi
          </a>
          <a href="/#menu" className="text-slate-700 hover:text-[#176b4d]">
            Menu
          </a>
          <a href="/#keranjang" className="flex items-center gap-1 text-slate-700 hover:text-[#176b4d]">
            <ShoppingCart size={16} />
            <span>Keranjang</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
