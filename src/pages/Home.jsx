import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AtSign, Clock, MapPin, Minus, Phone, Plus, Send, ShoppingCart, Trash2, Users } from 'lucide-react'
import logoUrl from '../../images/Logo.png'
import { formatCurrency } from '../utils/formatCurrency.js'

const menus = [
  { id: 'pentol-kasar', name: 'Pentol Kasar', category: 'Bakso', price: 10000, description: 'Pentol bakso bertekstur dengan kuah hangat khas Bakso Kalijogo.' },
  { id: 'pentol-halus', name: 'Pentol Halus', category: 'Bakso', price: 10000, description: 'Pentol bakso lembut untuk pelanggan yang suka rasa klasik.' },
  { id: 'siomay', name: 'Siomay', category: 'Pelengkap', price: 8000, description: 'Siomay gurih sebagai pelengkap semangkuk bakso.' },
  { id: 'tahu-bakso', name: 'Tahu Bakso', category: 'Pelengkap', price: 8000, description: 'Tahu isi bakso yang cocok ditambah ke menu utama.' },
  { id: 'gorengan', name: 'Gorengan', category: 'Pelengkap', price: 5000, description: 'Gorengan renyah untuk teman makan bakso.' },
  { id: 'es-teh', name: 'Es Teh', category: 'Minuman', price: 4000, description: 'Es teh segar untuk menemani menu bakso.' },
  { id: 'teh-hangat', name: 'Teh Hangat', category: 'Minuman', price: 4000, description: 'Teh hangat sederhana untuk pelanggan yang ingin minuman ringan.' },
  { id: 'air-mineral', name: 'Air Mineral', category: 'Minuman', price: 3000, description: 'Air mineral botol.' },
]

const stats = [
  { label: 'Berdiri sejak', value: '12 Oktober 2022' },
  { label: 'Karyawan', value: '4 orang' },
  { label: 'Jam buka', value: '09.00 - 20.00 WIB' },
]

export default function Home() {
  const navigate = useNavigate()
  const [cart, setCart] = useState([])

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.price, 0)

  const featuredMenu = useMemo(() => menus.slice(0, 4), [])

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
    <div className="bg-[#fff9f0]">
      <section className="relative overflow-hidden bg-[#1f130f] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,154,33,0.35),transparent_35%),linear-gradient(135deg,rgba(23,107,77,0.7),rgba(31,19,15,0.95))]" />
        <div className="relative mx-auto grid min-h-[560px] max-w-6xl items-center gap-7 px-3 py-8 sm:px-4 md:min-h-[620px] md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:py-14">
          <div>
            <p className="text-sm font-semibold uppercase text-[#f4c46b]">Bakso Kalijogo Surabaya</p>
            <h1 className="mt-3 max-w-2xl text-3xl font-black leading-tight sm:text-4xl md:mt-4 md:text-6xl">
              Bakso hangat, menu digital, pesan lebih cepat.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7 md:mt-5">
              Nikmati pilihan pentol, siomay, tahu bakso, gorengan, dan minuman dari Bakso Kalijogo. Pesan online dari website atau scan QR menu saat makan di tempat.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
              <a href="#menu" className="rounded-md bg-[#d49a21] px-4 py-2.5 text-sm font-bold text-[#1f130f] md:px-5 md:py-3">
                Pesan Sekarang
              </a>
              <a href="#about" className="rounded-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white md:px-5 md:py-3">
                Tentang Kami
              </a>
            </div>
          </div>
          <div className="mx-auto w-full max-w-xs sm:max-w-md">
            <div className="rounded-lg bg-white/95 p-4 shadow-2xl sm:p-6">
              <img src={logoUrl} alt="Logo Bakso Kalijogo" className="mx-auto w-full max-w-[230px] sm:max-w-sm" />
              <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3">
                {featuredMenu.map((menu) => (
                  <div key={menu.id} className="rounded-md bg-[#fff4df] p-2 text-[#17212b] sm:p-3">
                    <p className="text-xs font-bold sm:text-sm">{menu.name}</p>
                    <p className="mt-1 text-xs text-slate-600">{formatCurrency(menu.price)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-20 py-10 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-3 sm:px-4 md:grid-cols-[0.9fr_1.1fr] md:gap-8">
          <div className="rounded-lg border border-[#ead9bd] bg-white p-4 shadow-sm sm:p-6">
            <img src={logoUrl} alt="Logo Bakso Kalijogo" className="mx-auto max-w-[220px] sm:max-w-xs" />
            <div className="mt-4 grid gap-2 sm:mt-6 sm:gap-3">
              {stats.map((item) => (
                <div key={item.label} className="rounded-md bg-[#fff9f0] p-3 sm:p-4">
                  <p className="text-xs font-semibold uppercase text-[#b42318]">{item.label}</p>
                  <p className="mt-1 font-bold text-[#17212b]">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold uppercase text-[#b42318]">About Bakso Kalijogo</p>
            <h2 className="mt-2 text-2xl font-black text-[#17212b] md:text-4xl">Usaha bakso lokal yang tumbuh dari lingkungan sekitar.</h2>
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-700 sm:text-base sm:leading-7 md:mt-5 md:space-y-4">
              <p>
                Bakso Kalijogo berdiri pada 12 Oktober 2022 sebagai usaha makanan dan minuman yang melayani warga sekitar serta santri Pondok Pesantren. Usaha ini diawali dengan modal pribadi sebesar Rp 25.000.000 yang digunakan untuk menyiapkan kebutuhan operasional seperti gerobak, freezer, meja, kursi, peralatan masak, perlengkapan saji, banner, dan neon box.
              </p>
              <p>
                Menu utama yang ditawarkan meliputi pentol kasar, pentol halus, siomay, tahu bakso, gorengan, air mineral, es teh, dan teh hangat. Bahan penjualan dibeli dari Pasar Kembang, sedangkan hasil keuntungan digunakan kembali untuk membeli bahan bakso, melengkapi stok minuman, dan sebagian masuk ke kas Pondok Pesantren.
              </p>
              <p>
                Selama ini proses pemesanan dan pembukuan masih berjalan secara manual. Karena itu, website ini dikembangkan sebagai langkah digitalisasi sederhana agar pelanggan bisa melihat menu dan melakukan pemesanan dengan lebih mudah, sementara pedagang dapat menerima pesanan dan mencatat transaksi dengan lebih rapi.
              </p>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#ead9bd] bg-white p-3 sm:p-4">
                <Users className="text-[#176b4d]" size={22} />
                <p className="mt-3 text-sm font-bold">Target pelanggan</p>
                <p className="mt-1 text-sm text-slate-600">Warga sekitar dan santri Pondok Pesantren.</p>
              </div>
              <div className="rounded-lg border border-[#ead9bd] bg-white p-3 sm:p-4">
                <Clock className="text-[#176b4d]" size={22} />
                <p className="mt-3 text-sm font-bold">Operasional</p>
                <p className="mt-1 text-sm text-slate-600">Buka setiap hari pukul 09.00-20.00 WIB.</p>
              </div>
              <div className="rounded-lg border border-[#ead9bd] bg-white p-3 sm:p-4">
                <ShoppingCart className="text-[#176b4d]" size={22} />
                <p className="mt-3 text-sm font-bold">Pemesanan</p>
                <p className="mt-1 text-sm text-slate-600">Online dari website dan QR menu di meja.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="lokasi" className="scroll-mt-20 bg-white py-10 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-3 sm:px-4 md:grid-cols-[0.85fr_1.15fr] md:gap-8">
          <div>
            <p className="text-sm font-bold uppercase text-[#b42318]">Lokasi Restoran</p>
            <h2 className="mt-2 text-2xl font-black text-[#17212b] md:text-3xl">Datang langsung ke Bakso Kalijogo.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-700 sm:text-base sm:leading-7 md:mt-4">
              Jl. Simo Kalangan, Kel. Simomulyo, Kec. Sukomanunggal, Surabaya, Jawa Timur 60281.
            </p>
            <div className="mt-4 rounded-lg bg-[#fff9f0] p-3 sm:p-4 md:mt-5">
              <div className="flex gap-3">
                <MapPin className="mt-1 shrink-0 text-[#176b4d]" size={22} />
                <div>
                  <p className="font-bold">Bakso Kalijogo Surabaya</p>
                  <p className="mt-1 text-sm text-slate-600">Buka 09.00-20.00 WIB</p>
                </div>
              </div>
            </div>
          </div>
          <div className="min-h-[240px] rounded-lg border border-slate-200 bg-[#f1f5f9] p-3 shadow-sm sm:p-4 md:min-h-[320px]">
            <div className="grid h-full min-h-[220px] place-items-center rounded-md bg-[linear-gradient(135deg,#e2e8f0,#fff9f0)] px-3 text-center md:min-h-[290px]">
              <div>
                <MapPin className="mx-auto text-[#b42318]" size={36} />
                <p className="mt-3 font-bold text-slate-900">Area peta lokasi</p>
                <p className="mt-1 max-w-sm text-sm text-slate-600">
                  Nanti bagian ini bisa dihubungkan ke Google Maps ketika link lokasi resmi sudah tersedia.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="menu" className="scroll-mt-20 py-10 md:py-16">
        <div className="mx-auto max-w-6xl px-3 sm:px-4">
          <div className="mb-5 flex flex-col justify-between gap-3 md:mb-8 md:flex-row md:items-end md:gap-4">
            <div>
              <p className="text-sm font-bold uppercase text-[#b42318]">Menu Pemesanan Online</p>
              <h2 className="mt-2 text-2xl font-black text-[#17212b] md:text-3xl">Pilih menu favoritmu.</h2>
            </div>
            <a href="#keranjang" className="inline-flex w-fit items-center gap-2 rounded-md bg-[#176b4d] px-3 py-2.5 text-sm font-bold text-white md:px-4 md:py-3">
              <ShoppingCart size={18} />
              Keranjang ({totalItems})
            </a>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {menus.map((menu) => (
              <article key={menu.id} className="flex rounded-lg border border-[#ead9bd] bg-white p-3 shadow-sm sm:p-4">
                <div className="flex w-full flex-col">
                  <div className="grid aspect-[4/3] place-items-center rounded-md bg-[#fff4df] px-2 text-center text-xs font-bold text-[#176b4d] sm:text-sm">
                    {menu.name}
                  </div>
                  <p className="mt-3 text-[11px] font-bold uppercase text-[#b42318] sm:mt-4 sm:text-xs">{menu.category}</p>
                  <h3 className="mt-1 text-sm font-black sm:text-lg">{menu.name}</h3>
                  <p className="mt-2 flex-1 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">{menu.description}</p>
                  <div className="mt-3 grid gap-2 sm:mt-4 sm:flex sm:items-center sm:justify-between sm:gap-3">
                    <p className="text-sm font-black text-[#176b4d] sm:text-base">{formatCurrency(menu.price)}</p>
                    <button
                      type="button"
                      onClick={() => addToCart(menu)}
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-[#176b4d] px-2 py-2 text-xs font-bold text-white sm:px-3 sm:text-sm"
                    >
                      <Plus size={16} />
                      Tambah
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="keranjang" className="scroll-mt-20 bg-white py-10 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-3 sm:px-4 md:grid-cols-[1fr_0.8fr] md:gap-8">
          <div>
            <p className="text-sm font-bold uppercase text-[#b42318]">Keranjang</p>
            <h2 className="mt-2 text-2xl font-black text-[#17212b] md:text-3xl">Ringkasan pesanan online.</h2>
            <div className="mt-4 space-y-2 sm:mt-6 sm:space-y-3">
              {cart.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600 sm:p-6 sm:text-base">
                  Keranjang masih kosong. Tambahkan menu terlebih dahulu.
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:gap-4 sm:p-4">
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{formatCurrency(item.price)} x {item.qty}</p>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      <button type="button" onClick={() => decreaseItem(item.id)} className="rounded-md border border-slate-200 p-1.5 sm:p-2">
                        <Minus size={16} />
                      </button>
                      <span className="w-6 text-center font-bold">{item.qty}</span>
                      <button type="button" onClick={() => addToCart(item)} className="rounded-md border border-slate-200 p-1.5 sm:p-2">
                        <Plus size={16} />
                      </button>
                      <button type="button" onClick={() => removeItem(item.id)} className="rounded-md border border-red-100 p-1.5 text-red-600 sm:p-2">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <aside className="h-fit rounded-lg border border-[#ead9bd] bg-[#fff9f0] p-4 sm:p-5">
            <h3 className="text-xl font-black">Total Pesanan</h3>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Total item</span>
                <strong>{totalItems}</strong>
              </div>
              <div className="flex justify-between border-t border-[#ead9bd] pt-3 text-base">
                <span>Total bayar</span>
                <strong>{formatCurrency(totalPrice)}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={goToCheckout}
              disabled={!cart.length}
              className="mt-6 w-full rounded-md bg-[#176b4d] px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              Lanjut Checkout
            </button>
            <p className="mt-3 text-xs leading-5 text-slate-600">
              Pesanan online menggunakan pembayaran QR/QRIS dan akan masuk ke dashboard admin.
            </p>
          </aside>
        </div>
      </section>

      <section id="kontak" className="py-10 md:py-16">
        <div className="mx-auto max-w-6xl px-3 sm:px-4">
          <div className="rounded-lg bg-[#17212b] p-4 text-white sm:p-6 md:p-8">
            <div className="grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-center">
              <div>
                <p className="text-sm font-bold uppercase text-[#f4c46b]">Kontak Resto</p>
                <h2 className="mt-2 text-2xl font-black md:text-3xl">Hubungi Bakso Kalijogo.</h2>
                <p className="mt-3 text-sm leading-6 text-white/75 sm:text-base sm:leading-7 md:mt-4">
                  Untuk informasi menu, pemesanan, atau pertanyaan lain, pelanggan dapat menghubungi restoran melalui kontak digital berikut.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <a href="#" className="rounded-md bg-white/10 p-4 hover:bg-white/15">
                  <Phone size={22} />
                  <p className="mt-3 font-bold">WhatsApp</p>
                  <p className="mt-1 text-sm text-white/65">Nomor resto</p>
                </a>
                <a href="#" className="rounded-md bg-white/10 p-4 hover:bg-white/15">
                  <AtSign size={22} />
                  <p className="mt-3 font-bold">Instagram</p>
                  <p className="mt-1 text-sm text-white/65">Bakso Kalijogo</p>
                </a>
                <a href="#" className="rounded-md bg-white/10 p-4 hover:bg-white/15">
                  <Send size={22} />
                  <p className="mt-3 font-bold">TikTok</p>
                  <p className="mt-1 text-sm text-white/65">Konten resto</p>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
