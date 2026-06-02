import { useEffect, useMemo, useState } from 'react'
import { Banknote, Landmark, Minus, Plus, QrCode, ReceiptText, Trash2 } from 'lucide-react'
import { listenMenus } from '../../services/menuService.js'
import { createOrder } from '../../services/orderService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { generateOrderCode } from '../../utils/generateOrderCode.js'

const paymentOptions = [
  { value: 'Cash', label: 'Cash', icon: Banknote },
  { value: 'QRIS', label: 'QR', icon: QrCode },
  { value: 'Transfer Bank', label: 'TF Bank', icon: Landmark },
]

function buildCartItem(menu, qty) {
  return {
    id: menu.id,
    name: menu.name,
    category: menu.category,
    price: menu.price,
    qty,
    subtotal: menu.price * qty,
  }
}

export default function Cashier() {
  const [menus, setMenus] = useState([])
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [customerName, setCustomerName] = useState('Pelanggan Offline')
  const [tableNumber, setTableNumber] = useState('')
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successCode, setSuccessCode] = useState('')

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.subtotal, 0)

  useEffect(() => listenMenus(setMenus), [])

  const groupedMenus = useMemo(() => {
    return menus.filter((menu) => menu.isAvailable !== false).reduce((groups, menu) => {
      const current = groups.get(menu.category) || []
      groups.set(menu.category, [...current, menu])
      return groups
    }, new Map())
  }, [menus])

  function updateQty(menu, nextQty) {
    setSuccessCode('')
    setCart((current) => {
      if (nextQty <= 0) {
        return current.filter((item) => item.id !== menu.id)
      }

      const existing = current.find((item) => item.id === menu.id)
      if (!existing) {
        return [...current, buildCartItem(menu, nextQty)]
      }

      return current.map((item) => (item.id === menu.id ? buildCartItem(menu, nextQty) : item))
    })
  }

  function addMenu(menu) {
    const currentQty = cart.find((item) => item.id === menu.id)?.qty || 0
    updateQty(menu, currentQty + 1)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccessCode('')

    if (!cart.length) {
      setError('Pilih minimal satu menu untuk transaksi kasir.')
      return
    }

    setIsSubmitting(true)

    try {
      const orderCode = generateOrderCode()
      await createOrder({
        orderCode,
        orderType: 'offline',
        source: 'pos_admin',
        customerName: customerName.trim() || 'Pelanggan Offline',
        customerPhone: '',
        customerAddress: '',
        customerMapsUrl: '',
        customerLocation: null,
        addressNote: '',
        note: note.trim(),
        tableNumber: tableNumber.trim() || null,
        items: cart,
        totalItems,
        totalPrice,
        paymentMethod,
        deliveryMethod: 'Kasir Offline',
        paymentStatus: 'Dibayar',
        orderStatus: 'Selesai',
      })

      setCart([])
      setTableNumber('')
      setNote('')
      setCustomerName('Pelanggan Offline')
      setSuccessCode(orderCode)
    } catch (err) {
      setError(err.message || 'Transaksi kasir gagal disimpan.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="min-h-screen px-3 py-4 sm:px-4 md:px-8 md:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-2xl font-black tracking-tight">Kasir Offline</h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Catat penjualan langsung di kasir dengan pembayaran cash, QR, atau transfer bank.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
          <p className="text-slate-500">Total transaksi</p>
          <p className="text-xl font-black">{formatCurrency(totalPrice)}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_390px]">
        <div className="grid gap-4">
          {Array.from(groupedMenus.entries()).map(([category, menus]) => (
            <section key={category}>
              <h2 className="mb-3 text-lg font-black">{category}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {menus.map((menu) => {
                  const qty = cart.find((item) => item.id === menu.id)?.qty || 0
                  return (
                    <article key={menu.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="min-h-28">
                        <p className="text-sm font-semibold text-[#176b4d]">{menu.category}</p>
                        <h3 className="mt-1 text-lg font-black">{menu.name}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{menu.description}</p>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <strong>{formatCurrency(menu.price)}</strong>
                        {qty ? (
                          <div className="flex items-center rounded-md border border-slate-200">
                            <button
                              type="button"
                              onClick={() => updateQty(menu, qty - 1)}
                              className="grid h-10 w-10 place-items-center text-slate-700"
                              aria-label={`Kurangi ${menu.name}`}
                            >
                              <Minus size={16} />
                            </button>
                            <span className="grid h-10 min-w-10 place-items-center border-x border-slate-200 px-3 text-sm font-black">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(menu, qty + 1)}
                              className="grid h-10 w-10 place-items-center text-slate-700"
                              aria-label={`Tambah ${menu.name}`}
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addMenu(menu)}
                            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#176b4d] px-3 py-2 text-sm font-bold text-white"
                          >
                            <Plus size={16} />
                            Tambah
                          </button>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="h-fit rounded-lg border border-slate-200 bg-white p-4 shadow-sm xl:sticky xl:top-5">
          <div className="flex items-center gap-2">
            <ReceiptText className="text-[#176b4d]" size={22} />
            <h2 className="text-xl font-black">Transaksi</h2>
          </div>

          <div className="mt-4 grid gap-3">
            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-700">Nama pelanggan</span>
              <input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                placeholder="Pelanggan Offline"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-700">Nomor meja</span>
              <input
                value={tableNumber}
                onChange={(event) => setTableNumber(event.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                placeholder="Opsional"
              />
            </label>

            <fieldset>
              <legend className="text-sm font-bold text-slate-700">Pembayaran</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {paymentOptions.map((option) => {
                  const Icon = option.icon
                  const isSelected = paymentMethod === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPaymentMethod(option.value)}
                      className={`grid min-h-20 place-items-center rounded-md border px-2 py-3 text-center text-xs font-black ${
                        isSelected ? 'border-[#176b4d] bg-[#176b4d] text-white' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <Icon size={20} />
                      <span>{option.label}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-5 space-y-3">
            {cart.length ? (
              cart.map((item) => (
                <div key={item.id} className="grid grid-cols-[1fr_auto] gap-3 border-b border-slate-100 pb-3 text-sm">
                  <div>
                    <p className="font-bold">{item.name}</p>
                    <p className="mt-1 text-slate-500">
                      {formatCurrency(item.price)} x {item.qty}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-black">{formatCurrency(item.subtotal)}</p>
                    <button
                      type="button"
                      onClick={() => updateQty(item, 0)}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-rose-600"
                    >
                      <Trash2 size={14} />
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-md bg-slate-50 p-4 text-sm text-slate-600">Belum ada menu dipilih.</p>
            )}
          </div>

          <label className="mt-4 grid gap-2">
            <span className="text-sm font-bold text-slate-700">Catatan</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="min-h-20 rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
              placeholder="Contoh: tanpa sambal"
            />
          </label>

          <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between">
              <span>Total item</span>
              <strong>{totalItems}</strong>
            </div>
            <div className="flex justify-between">
              <span>Pembayaran</span>
              <strong>{paymentMethod}</strong>
            </div>
            <div className="flex justify-between text-base">
              <span>Total bayar</span>
              <strong>{formatCurrency(totalPrice)}</strong>
            </div>
          </div>

          {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          {successCode ? (
            <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
              Transaksi tersimpan: {successCode}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting || !cart.length}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#176b4d] px-4 py-3 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ReceiptText size={18} />
            {isSubmitting ? 'Menyimpan...' : 'Simpan Penjualan'}
          </button>
        </form>
      </div>
    </section>
  )
}
