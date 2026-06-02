import { useMemo, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Banknote, Bike, CreditCard, Landmark, PackageCheck, QrCode, ShoppingCart, Store } from 'lucide-react'
import DeliveryMapPicker from '../components/DeliveryMapPicker.jsx'
import { restaurantProfile } from '../data.js'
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

const paymentOptions = [
  {
    value: 'Cash di Kasir',
    label: 'Cash di Kasir',
    description: 'Bayar tunai langsung di kasir dengan menunjukkan QR pesanan.',
    icon: Banknote,
    forDineInOnly: true,
  },
  {
    value: 'QRIS',
    label: 'QRIS',
    description: 'Bayar menggunakan scan QR/QRIS setelah pesanan dibuat.',
    icon: QrCode,
  },
  {
    value: 'Transfer Bank',
    label: 'Transfer Bank',
    description: 'Bayar melalui rekening bank resto dan konfirmasi via WhatsApp.',
    icon: Landmark,
  },
]

const deliveryOptions = [
  {
    value: 'Gojek',
    label: 'Gojek',
    description: 'Pesanan dikirim menggunakan layanan Gojek.',
    icon: Bike,
  },
  {
    value: 'Grab',
    label: 'Grab',
    description: 'Pesanan dikirim menggunakan layanan Grab.',
    icon: PackageCheck,
  },
  {
    value: 'Ambil di Tempat',
    label: 'Ambil di Tempat',
    description: 'Pelanggan mengambil pesanan langsung di resto.',
    icon: Store,
  },
]

export default function Checkout() {
  const navigate = useNavigate()
  const location = useLocation()
  
  const orderType = location.state?.orderType || 'online'
  const tableNumber = location.state?.tableNumber || null

  const [cart] = useState(readCheckoutCart)
  const [paymentMethod, setPaymentMethod] = useState(orderType === 'dine_in' ? 'Cash di Kasir' : 'QRIS')
  const [deliveryMethod, setDeliveryMethod] = useState(orderType === 'dine_in' ? 'Makan di Tempat' : 'Gojek')
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [customerMapsUrl, setCustomerMapsUrl] = useState('')
  const [customerLocation, setCustomerLocation] = useState(null)
  const [addressNote, setAddressNote] = useState('')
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

    if (orderType !== 'dine_in' && (!customerName.trim() || !phone.trim())) {
      setError('Nama dan nomor WhatsApp wajib diisi.')
      return
    }

    if (orderType !== 'dine_in' && deliveryMethod !== 'Ambil di Tempat' && (!customerAddress.trim() || !customerLocation)) {
      setError('Alamat dan titik lokasi peta wajib diisi untuk pengiriman Gojek atau Grab.')
      return
    }

    setIsSubmitting(true)

    try {
      const order = {
        orderCode,
        orderType,
        source: orderType === 'dine_in' ? 'qr_meja' : 'website',
        customerName: orderType === 'dine_in' ? `Meja ${tableNumber}` : customerName.trim(),
        customerPhone: orderType === 'dine_in' ? '-' : phone.trim(),
        customerAddress: customerAddress.trim(),
        customerMapsUrl: customerMapsUrl.trim(),
        customerLocation,
        addressNote: addressNote.trim(),
        note: note.trim(),
        tableNumber,
        items: cart,
        totalItems,
        totalPrice,
        paymentMethod,
        deliveryMethod,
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
    <section className="min-h-screen bg-[#f4efe2] px-3 py-5 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 sm:mb-6">
          <Link to="/#keranjang" className="text-sm font-bold text-[#2f6b4f]">
            Kembali ke keranjang
          </Link>
          <h1 className="mt-3 text-3xl font-black leading-tight text-[#2f291f] sm:text-4xl">
            {orderType === 'dine_in' ? `Pesanan Meja ${tableNumber || ''}` : 'Checkout Pesanan Online'}
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-[#6d6252]">
            {orderType === 'dine_in' 
              ? 'Pilih pembayaran dan isi data untuk menyelesaikan pesanan meja Anda.'
              : 'Pilih pembayaran, pengiriman, lalu isi data pelanggan untuk membuat pesanan.'}
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_0.85fr] lg:gap-6">
          <form onSubmit={handleSubmit} className="rounded-lg border border-[#d8c8aa] bg-[#fffaf0] p-4 shadow-sm sm:p-5">
            <div className="grid gap-5">
              <fieldset>
                <legend className="text-base font-black text-[#2f291f]">1. Pembayaran</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {paymentOptions
                    .filter((opt) => orderType === 'dine_in' || !opt.forDineInOnly)
                    .map((option) => {
                    const Icon = option.icon
                    const isSelected = paymentMethod === option.value
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition ${
                          isSelected
                            ? 'border-[#2f6b4f] bg-[#eadfca] shadow-sm'
                            : 'border-[#d8c8aa] bg-[#fffdf7] hover:border-[#bda878]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={option.value}
                          checked={isSelected}
                          onChange={(event) => setPaymentMethod(event.target.value)}
                          className="mt-1 accent-[#2f6b4f]"
                        />
                        <span className="flex gap-3">
                          <Icon className="mt-0.5 shrink-0 text-[#2f6b4f]" size={22} />
                          <span>
                            <span className="block font-black text-[#2f291f]">{option.label}</span>
                            <span className="mt-1 block text-sm leading-6 text-[#6d6252]">{option.description}</span>
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <fieldset className={orderType === 'dine_in' ? 'hidden' : 'block'}>
                <legend className="text-base font-black text-[#2f291f]">2. Pengiriman</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {deliveryOptions.map((option) => {
                    const Icon = option.icon
                    const isSelected = deliveryMethod === option.value
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition ${
                          isSelected
                            ? 'border-[#2f6b4f] bg-[#eadfca] shadow-sm'
                            : 'border-[#d8c8aa] bg-[#fffdf7] hover:border-[#bda878]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryMethod"
                          value={option.value}
                          checked={isSelected}
                          onChange={(event) => setDeliveryMethod(event.target.value)}
                          className="mt-1 accent-[#2f6b4f]"
                        />
                        <span>
                          <Icon className="text-[#2f6b4f]" size={22} />
                          <span className="mt-2 block font-black text-[#2f291f]">{option.label}</span>
                          <span className="mt-1 block text-sm leading-6 text-[#6d6252]">{option.description}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              {orderType !== 'dine_in' && (
                <>
                  <label className="grid gap-2">
                    <span className="text-base font-black text-[#2f291f]">3. Nama pelanggan</span>
                    <input
                      value={customerName}
                      onChange={(event) => setCustomerName(event.target.value)}
                      className="rounded-md border border-[#d8c8aa] bg-[#fffdf7] px-3 py-2.5 text-[#2f291f] outline-none focus:border-[#2f6b4f] sm:py-3"
                      placeholder="Contoh: Tegar"
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-base font-black text-[#2f291f]">4. No WA</span>
                    <input
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="rounded-md border border-[#d8c8aa] bg-[#fffdf7] px-3 py-2.5 text-[#2f291f] outline-none focus:border-[#2f6b4f] sm:py-3"
                      placeholder="Contoh: 081234567890"
                    />
                  </label>
                </>
              )}

              <label className="grid gap-2">
                <span className="text-base font-black text-[#2f291f]">5. Catatan pesanan</span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="min-h-24 rounded-md border border-[#d8c8aa] bg-[#fffdf7] px-3 py-2.5 text-[#2f291f] outline-none focus:border-[#2f6b4f] sm:min-h-28 sm:py-3"
                  placeholder="Contoh: sambal dipisah, tidak pakai bawang goreng"
                />
              </label>

              <div className={orderType === 'dine_in' ? 'hidden' : 'grid gap-5'}>
                <div className="grid gap-2">
                  <span className="text-base font-black text-[#2f291f]">6. Alamat</span>
                  <textarea
                    value={customerAddress}
                    onChange={(event) => setCustomerAddress(event.target.value)}
                    className="min-h-24 rounded-md border border-[#d8c8aa] bg-[#fffdf7] px-3 py-2.5 text-[#2f291f] outline-none focus:border-[#2f6b4f] sm:min-h-28 sm:py-3"
                    placeholder="Contoh: Jl. Simo Kalangan No. 10, depan warung kopi"
                  />
                  <span className="text-sm leading-6 text-[#6d6252]">
                    Wajib diisi jika memilih Gojek atau Grab. Boleh dikosongkan jika ambil di tempat.
                  </span>
                </div>

                <div className="grid gap-2">
                  <span className="text-base font-black text-[#2f291f]">7. Titik alamat pengiriman</span>
                  <DeliveryMapPicker
                    value={customerLocation}
                    onChange={(location) => {
                      setCustomerLocation({ lat: location.lat, lng: location.lng })
                      setCustomerMapsUrl(location.mapsUrl)
                      if (location.address) {
                        setCustomerAddress(location.address)
                      }
                    }}
                  />
                  <span className="text-sm leading-6 text-[#6d6252]">
                    Cari alamat, klik peta, atau geser marker untuk menentukan titik pengiriman dengan OpenStreetMap.
                  </span>
                </div>

                <label className="grid gap-2">
                  <span className="text-base font-black text-[#2f291f]">8. Patokan alamat</span>
                  <textarea
                    value={addressNote}
                    onChange={(event) => setAddressNote(event.target.value)}
                    className="min-h-20 rounded-md border border-[#d8c8aa] bg-[#fffdf7] px-3 py-2.5 text-[#2f291f] outline-none focus:border-[#2f6b4f] sm:py-3"
                    placeholder="Contoh: rumah pagar hijau, dekat masjid, masuk gang kecil"
                  />
                </label>
              </div>
            </div>

            <div className="mt-5 rounded-lg bg-[#eadfca] p-3 sm:p-4">
              <div className="flex gap-3">
                <CreditCard className="mt-1 shrink-0 text-[#2f6b4f]" size={24} />
                <div>
                  <p className="font-bold">Pembayaran: {paymentMethod}</p>
                  <p className="mt-1 font-bold">Pengiriman: {deliveryMethod}</p>
                  {orderType === 'dine_in' && <p className="mt-1 font-bold">Meja: {tableNumber}</p>}
                  <p className="mt-1 text-sm leading-6 text-[#6d6252]">
                    {restaurantProfile.payment.instruction}
                  </p>
                </div>
              </div>
            </div>

            {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

            <button
              type="submit"
              disabled={isSubmitting || !cart.length}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2f6b4f] px-4 py-2.5 text-sm font-bold text-[#fffaf0] disabled:cursor-not-allowed disabled:opacity-60 sm:py-3"
            >
              <CreditCard size={18} />
              {isSubmitting ? 'Menyimpan Pesanan...' : 'Buat Pesanan'}
            </button>
          </form>

          <aside className="h-fit rounded-lg border border-[#d8c8aa] bg-[#fffaf0] p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-2">
              <ShoppingCart className="text-[#2f6b4f]" size={22} />
              <h2 className="text-xl font-black">Ringkasan</h2>
            </div>

            <div className="mt-5 space-y-3">
              {cart.length ? (
                cart.map((item) => (
                  <div key={item.id} className="flex justify-between gap-3 border-b border-[#eadfca] pb-3 text-sm">
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="mt-1 text-[#7a6f5c]">{formatCurrency(item.price)} x {item.qty}</p>
                    </div>
                    <p className="font-bold">{formatCurrency(item.subtotal)}</p>
                  </div>
                ))
              ) : (
                <p className="rounded-md bg-[#f4efe2] p-4 text-sm text-[#6d6252]">Keranjang kosong.</p>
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
              <div className="flex justify-between gap-4">
                <span>Pembayaran</span>
                <strong>{paymentMethod}</strong>
              </div>
              {orderType !== 'dine_in' && (
                <div className="flex justify-between gap-4">
                  <span>Pengiriman</span>
                  <strong>{deliveryMethod}</strong>
                </div>
              )}
              {orderType === 'dine_in' && (
                <div className="flex justify-between gap-4">
                  <span>Meja</span>
                  <strong>{tableNumber}</strong>
                </div>
              )}
              <div className="flex justify-between border-t border-[#d8c8aa] pt-3 text-base">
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
