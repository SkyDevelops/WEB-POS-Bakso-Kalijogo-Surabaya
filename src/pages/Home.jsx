import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AtSign,
  Clock,
  MapPin,
  Minus,
  Phone,
  Plus,
  Send,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react'
import logoUrl from '../../images/Logo.png'
import { menuItems, restaurantProfile } from '../data.js'
import { formatCurrency } from '../utils/formatCurrency.js'

function MenuItemCard({ menu, onAdd }) {
  return (
    <article className="flex min-h-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-4">
      <div className="flex w-full flex-col">
        <div className="grid aspect-[5/3] place-items-center rounded-md bg-[var(--surface-muted)] px-3 text-center">
          <span className="text-base font-black text-[var(--primary)] sm:text-lg">{menu.name}</span>
        </div>
        <p className="mt-3 text-xs font-bold uppercase tracking-wide text-[var(--accent)]">{menu.category}</p>
        <h3 className="mt-1 text-lg font-black leading-snug text-[var(--text)] sm:text-xl">{menu.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-[var(--text-muted)] sm:text-[15px]">{menu.description}</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-black text-[var(--primary)]">{formatCurrency(menu.price)}</p>
          <button
            type="button"
            onClick={() => onAdd(menu)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white active:scale-[0.99]"
          >
            <Plus size={18} />
            Tambah
          </button>
        </div>
      </div>
    </article>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [cart, setCart] = useState([])

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.price, 0)
  const featuredMenu = useMemo(() => menuItems.slice(0, 4), [])

  function addToCart(menu) {
    setCart((current) => {
      const existing = current.find((item) => item.id === menu.id)
      if (existing) {
        return current.map((item) => (item.id === menu.id ? { ...item, qty: item.qty + 1 } : item))
      }
      return [...current, { ...menu, qty: 1 }]
    })
  }

  function decreaseItem(menuId) {
    setCart((current) =>
      current
        .map((item) => (item.id === menuId ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0),
    )
  }

  function removeItem(menuId) {
    setCart((current) => current.filter((item) => item.id !== menuId))
  }

  function goToCheckout() {
    const checkoutCart = cart.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      qty: item.qty,
      subtotal: item.price * item.qty,
    }))

    localStorage.setItem('baksoKalijogoCart', JSON.stringify(checkoutCart))
    navigate('/checkout')
  }

  return (
    <div className="bg-[var(--page)]">
      <section className="bg-[var(--hero)]">
        <div className="mx-auto grid min-h-[calc(100svh-64px)] max-w-6xl items-center gap-8 px-4 py-8 sm:px-5 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:py-12 lg:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">{restaurantProfile.name} Surabaya</p>
            <h1 className="mt-3 text-4xl font-black leading-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
              {restaurantProfile.tagline}
            </h1>
            <p className="mt-4 text-base leading-7 text-[var(--text-muted)] sm:text-lg sm:leading-8">
              {restaurantProfile.shortDescription}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href="#menu"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-[var(--primary)] px-5 py-3 text-base font-bold text-white"
              >
                Pesan Sekarang
              </a>
              <a
                href="#about"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-base font-bold text-[var(--primary)]"
              >
                Tentang Resto
              </a>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-[var(--surface)] p-4 shadow-sm">
                <p className="text-sm text-[var(--text-soft)]">Jam buka</p>
                <p className="mt-1 font-black text-[var(--text)]">{restaurantProfile.openHours}</p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] p-4 shadow-sm">
                <p className="text-sm text-[var(--text-soft)]">Menu aktif</p>
                <p className="mt-1 font-black text-[var(--text)]">{menuItems.length} pilihan</p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] p-4 shadow-sm">
                <p className="text-sm text-[var(--text-soft)]">Pembayaran</p>
                <p className="mt-1 font-black text-[var(--text)]">{restaurantProfile.payment.method}</p>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl sm:p-5">
              <img src={logoUrl} alt={`Logo ${restaurantProfile.name}`} className="mx-auto w-full max-w-[240px] rounded-md bg-[var(--page)] p-2 sm:max-w-[300px]" />
              <div className="mt-5 grid grid-cols-2 gap-3">
                {featuredMenu.map((menu) => (
                  <div key={menu.id} className="rounded-md bg-[var(--surface-soft)] p-3">
                    <p className="text-sm font-black text-[var(--text)]">{menu.name}</p>
                    <p className="mt-1 text-sm font-bold text-[var(--primary)]">{formatCurrency(menu.price)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-20 py-10 sm:py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-5 md:grid-cols-[0.85fr_1.15fr] lg:px-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:p-5">
            <img src={logoUrl} alt={`Logo ${restaurantProfile.name}`} className="mx-auto max-w-[220px] rounded-md bg-[var(--page)] p-2 sm:max-w-[280px]" />
            <div className="mt-5 grid gap-3">
              {[
                ['Berdiri sejak', restaurantProfile.establishedAt],
                ['Karyawan', restaurantProfile.employeeCount],
                ['Jam buka', restaurantProfile.openHours],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md bg-[var(--surface-soft)] p-4">
                  <p className="text-sm font-bold uppercase text-[var(--accent)]">{label}</p>
                  <p className="mt-1 text-lg font-black text-[var(--text)]">{value}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">Company Profile</p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-[var(--text)] sm:text-4xl">
              Usaha bakso lokal yang dekat dengan pelanggan.
            </h2>
            <div className="mt-4 space-y-4 text-base leading-8 text-[var(--text-muted)]">
              <p>{restaurantProfile.description}</p>
              <p>
                Menu utama yang ditawarkan meliputi pentol kasar, pentol halus, siomay, tahu bakso, gorengan,
                air mineral, es teh, dan teh hangat. Tampilan website dibuat kalem dan mudah dibaca agar nyaman
                dipakai oleh orang tua, remaja, anak-anak, dan pelanggan umum.
              </p>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
                <Users className="text-[var(--primary)]" size={24} />
                <p className="mt-3 font-black">Target pelanggan</p>
                <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{restaurantProfile.targetCustomer}</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
                <Clock className="text-[var(--primary)]" size={24} />
                <p className="mt-3 font-black">Operasional</p>
                <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Buka setiap hari pukul {restaurantProfile.openHours}.</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
                <ShoppingCart className="text-[var(--primary)]" size={24} />
                <p className="mt-3 font-black">Pemesanan</p>
                <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Online dari website dan QR menu saat makan di tempat.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="lokasi" className="scroll-mt-20 bg-[var(--surface)] py-10 sm:py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-5 md:grid-cols-[0.9fr_1.1fr] lg:px-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">Lokasi Resto</p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-[var(--text)] sm:text-4xl">Datang langsung ke {restaurantProfile.name}.</h2>
            <p className="mt-4 text-base leading-8 text-[var(--text-muted)]">{restaurantProfile.address}</p>
            <a
              href={restaurantProfile.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[var(--primary)] px-5 py-3 text-base font-bold text-white"
            >
              <MapPin size={20} />
              Buka Google Maps
            </a>
          </div>
          <a
            href={restaurantProfile.googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="group relative min-h-[260px] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-center shadow-sm sm:min-h-[320px]"
          >
            {restaurantProfile.locationImageUrl ? (
              <>
                <img
                  src={restaurantProfile.locationImageUrl}
                  alt={`Foto lokasi ${restaurantProfile.name}`}
                  className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </>
            ) : (
              <div className="grid min-h-[260px] place-items-center p-5 sm:min-h-[320px]">
                <div>
                  <MapPin className="mx-auto text-[var(--accent)]" size={44} />
                  <p className="mt-4 text-xl font-black text-[var(--text)]">Foto Lokasi {restaurantProfile.name}</p>
                  <p className="mx-auto mt-2 max-w-sm text-base leading-7 text-[var(--text-muted)]">
                    Nanti area ini diisi foto asli resto. Klik area ini untuk membuka arah lokasi di Google Maps.
                  </p>
                </div>
              </div>
            )}
          </a>
        </div>
      </section>

      <section id="menu" className="scroll-mt-20 py-10 sm:py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 lg:px-6">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">Pemesanan Online</p>
              <h2 className="mt-2 text-3xl font-black leading-tight text-[var(--text)] sm:text-4xl">Pilih menu favoritmu.</h2>
            </div>
            <a
              href="#keranjang"
              className="inline-flex min-h-12 w-fit items-center gap-2 rounded-md bg-[var(--primary)] px-5 py-3 text-base font-bold text-white"
            >
              <ShoppingCart size={20} />
              Keranjang ({totalItems})
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {menuItems.map((menu) => (
              <MenuItemCard key={menu.id} menu={menu} onAdd={addToCart} />
            ))}
          </div>
        </div>
      </section>

      <section id="keranjang" className="scroll-mt-20 bg-[var(--surface)] py-10 sm:py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-5 md:grid-cols-[1fr_0.78fr] lg:px-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">Keranjang</p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-[var(--text)] sm:text-4xl">Ringkasan pesanan online.</h2>
            <div className="mt-5 space-y-3">
              {cart.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--page)] p-5 text-base leading-7 text-[var(--text-muted)]">
                  Keranjang masih kosong. Tambahkan menu terlebih dahulu.
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center">
                    <div>
                      <p className="text-lg font-black text-[var(--text)]">{item.name}</p>
                      <p className="mt-1 text-base text-[var(--text-soft)]">
                        {formatCurrency(item.price)} x {item.qty}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <button type="button" onClick={() => decreaseItem(item.id)} className="grid min-h-10 min-w-10 place-items-center rounded-md border border-[var(--border)] bg-[var(--page)]">
                        <Minus size={18} />
                      </button>
                      <span className="w-8 text-center text-lg font-black">{item.qty}</span>
                      <button type="button" onClick={() => addToCart(item)} className="grid min-h-10 min-w-10 place-items-center rounded-md border border-[var(--border)] bg-[var(--page)]">
                        <Plus size={18} />
                      </button>
                      <button type="button" onClick={() => removeItem(item.id)} className="grid min-h-10 min-w-10 place-items-center rounded-md border border-red-100 text-red-600">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <aside className="h-fit rounded-lg border border-[var(--border)] bg-[var(--page)] p-5 shadow-sm">
            <h3 className="text-2xl font-black text-[var(--text)]">Total Pesanan</h3>
            <div className="mt-5 space-y-4 text-base">
              <div className="flex justify-between gap-4">
                <span>Total item</span>
                <strong>{totalItems}</strong>
              </div>
              <div className="flex justify-between gap-4 border-t border-[var(--border)] pt-4 text-lg">
                <span>Total bayar</span>
                <strong>{formatCurrency(totalPrice)}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={goToCheckout}
              disabled={!cart.length}
              className="mt-6 min-h-12 w-full rounded-md bg-[var(--primary)] px-5 py-3 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              Lanjut Checkout
            </button>
            <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">{restaurantProfile.payment.instruction}</p>
          </aside>
        </div>
      </section>

      <section id="kontak" className="py-10 sm:py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 lg:px-6">
          <div className="rounded-lg bg-[var(--primary)] p-5 text-white sm:p-6 md:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_1.15fr] md:items-center">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-[#d8b46a]">Kontak Resto</p>
                <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">Hubungi {restaurantProfile.name}.</h2>
                <p className="mt-3 text-base leading-8 text-[#e7dcc5]">
                  Untuk informasi menu, pemesanan, atau pertanyaan lain, pelanggan dapat menghubungi restoran melalui kontak digital berikut.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <a href={restaurantProfile.whatsappUrl} target="_blank" rel="noreferrer" className="rounded-md bg-[var(--page)]/10 p-4 hover:bg-[var(--page)]/15">
                  <Phone size={24} />
                  <p className="mt-3 font-black">WhatsApp</p>
                  <p className="mt-1 break-words text-sm text-[#e7dcc5]">{restaurantProfile.phone}</p>
                </a>
                <a href={restaurantProfile.instagramUrl} target="_blank" rel="noreferrer" className="rounded-md bg-[var(--page)]/10 p-4 hover:bg-[var(--page)]/15">
                  <AtSign size={24} />
                  <p className="mt-3 font-black">Instagram</p>
                  <p className="mt-1 text-sm text-[#e7dcc5]">Profil resto</p>
                </a>
                <a href={restaurantProfile.tiktokUrl} target="_blank" rel="noreferrer" className="rounded-md bg-[var(--page)]/10 p-4 hover:bg-[var(--page)]/15">
                  <Send size={24} />
                  <p className="mt-3 font-black">TikTok</p>
                  <p className="mt-1 text-sm text-[#e7dcc5]">Konten resto</p>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

