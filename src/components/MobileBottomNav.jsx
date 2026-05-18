import { Home, Info, MapPin, Menu as MenuIcon, ShoppingCart } from 'lucide-react'

const links = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/#about', label: 'Profil', icon: Info },
  { href: '/#lokasi', label: 'Lokasi', icon: MapPin },
  { href: '/#menu', label: 'Menu', icon: MenuIcon },
  { href: '/#keranjang', label: 'Pesanan', icon: ShoppingCart },
]

export default function MobileBottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#d8c8aa] bg-[#f4efe2]/95 px-2 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-2 shadow-[0_-8px_24px_rgba(47,41,31,0.12)] backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {links.map((item) => {
          const Icon = item.icon
          return (
            <a
              key={item.href}
              href={item.href}
              className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-md px-1 text-[11px] font-bold text-[#6d6252] active:bg-[#e7dcc5] active:text-[#2f6b4f]"
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}
