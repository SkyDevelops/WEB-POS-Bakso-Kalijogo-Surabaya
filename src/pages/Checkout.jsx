import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CreditCard, QrCode, ShoppingCart } from 'lucide-react'
import { createOrder } from '../services/orderService.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { generateOrderCode } from '../utils/generateOrderCode.js'

function readCheckoutCart() {
  try {
    return JSON.parse(localStorage.getItem('baksoKalijogoCart') || '[]')
  } catch {
    return []
  }
}

export default function Checkout() {
  const navigate = useNavigate()
  const [cart] = useState(readCheckoutCart)
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.subtotal, 0)

  const orderCode = useMemo(() => generateOrderCode(), [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!cart.length) {
      setError('Keranjang masih kosong.')
      return
    }

    if (!customerName.trim() || !phone.trim()) {
      setError('Nama dan nomor WhatsApp wajib diisi.')
      return
    }

    setIsSubmitting(true)

    try {
      const order = {
        orderCode,
        orderType: 'online',
        source: 'website',
        customerName: customerName.trim(),
        customerPhone: phone.trim(),
        note: note.trim(),
        tableNumber: null,
        items: cart,
        totalItems,
        totalPrice,
        paymentMethod: 'QRIS',
        paymentStatus: 'Belum Dibayar',
        orderStatus: 'Menunggu',
      }

      const orderId = await createOrder(order)
      localStorage.removeItem('baksoKalijogoCart')
      navigate(`/pesanan/${orderCode}`, { state: { orderId, order } })
    } catch (err) {
      setError(err.message || 'Pesanan gagal disimpan. Coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="min-h-screen bg-[#fff9f0] px-3 py-5 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 sm:mb-6">
          <Link to="/#keranjang" className="text-sm font-bold text-[#176b4d]">
            Kembali ke keranjang
          </Link>
          <h1 className="mt-3 text-2xl font-black text-[#17212b] sm:text-3xl">Checkout Pesanan Online</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Isi data pelanggan untuk membuat pesanan. Pembayaran online pada tahap ini menggunakan QR/QRIS manual.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_0.85fr] lg:gap-6">
          <form onSubmit={handleSubmit} className="rounded-lg border border-[#ead9bd] bg-white p-4 shadow-sm sm:p-5">
            <div className="grid gap-4">
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-800">Nama pelanggan</span>
                <input
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  className="rounded-md border border-slate-300 px-3 py-2.5 outline-none focus:border-[#176b4d] sm:py-3"
                  placeholder="Contoh: Tegar"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-800">Nomor WhatsApp</span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="rounded-md border border-slate-300 px-3 py-2.5 outline-none focus:border-[#176b4d] sm:py-3"
                  placeholder="Contoh: 081234567890"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-800">Catatan pesanan</span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="min-h-24 rounded-md border border-slate-300 px-3 py-2.5 outline-none focus:border-[#176b4d] sm:min-h-28 sm:py-3"
                  placeholder="Contoh: sambal dipisah, tidak pakai bawang goreng"
                />
              </label>
            </div>

            <div className="mt-5 rounded-lg bg-[#fff9f0] p-3 sm:p-4">
              <div className="flex gap-3">
                <QrCode className="mt-1 shrink-0 text-[#176b4d]" size={24} />
                <div>
                  <p className="font-bold">Metode pembayaran: QR/QRIS</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Setelah pesanan dibuat, pelanggan akan diarahkan ke halaman kode pesanan. Simpan kode tersebut untuk konfirmasi pembayaran kepada pedagang.
                  </p>
                </div>
              </div>
            </div>

            {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

            <button
              type="submit"
              disabled={isSubmitting || !cart.length}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#176b4d] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:py-3"
            >
              <CreditCard size={18} />
              {isSubmitting ? 'Menyimpan Pesanan...' : 'Buat Pesanan'}
            </button>
          </form>

          <aside className="h-fit rounded-lg border border-[#ead9bd] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-2">
              <ShoppingCart className="text-[#176b4d]" size={22} />
              <h2 className="text-xl font-black">Ringkasan</h2>
            </div>

            <div className="mt-5 space-y-3">
              {cart.length ? (
                cart.map((item) => (
                  <div key={item.id} className="flex justify-between gap-3 border-b border-slate-100 pb-3 text-sm">
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="mt-1 text-slate-500">{formatCurrency(item.price)} x {item.qty}</p>
                    </div>
                    <p className="font-bold">{formatCurrency(item.subtotal)}</p>
                  </div>
                ))
              ) : (
                <p className="rounded-md bg-slate-50 p-4 text-sm text-slate-600">Keranjang kosong.</p>
              )}
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Kode pesanan</span>
                <strong>{orderCode}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total item</span>
                <strong>{totalItems}</strong>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                <span>Total bayar</span>
                <strong>{formatCurrency(totalPrice)}</strong>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
