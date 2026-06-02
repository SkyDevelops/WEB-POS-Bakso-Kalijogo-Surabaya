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
  const [showCart, setShowCart] = useState(false)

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
      if (nextQty <= 0) return current.filter((item) => item.id !== menu.id)
      const existing = current.find((item) => item.id === menu.id)
      if (!existing) return [...current, buildCartItem(menu, nextQty)]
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
      setShowCart(false)
    } catch (err) {
      setError(err.message || 'Transaksi kasir gagal disimpan.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="min-h-screen px-3 py-3 sm:px-5 md:px-8 md:py-6">
      {/* Cart Drawer (mobile) */}
      {showCart && (
        <div className="fixed inset-0 z-40 xl:hidden" onClick={() => setShowCart(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
            <CartForm
              cart={cart}
              totalItems={totalItems}
              totalPrice={totalPrice}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              customerName={customerName}
              setCustomerName={setCustomerName}
              tableNumber={tableNumber}
              setTableNumber={setTableNumber}
              note={note}
              setNote={setNote}
              isSubmitting={isSubmitting}
              error={error}
              successCode={successCode}
              updateQty={updateQty}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-xl font-black tracking-tight sm:text-2xl">Kasir Offline</h1>
          <p className="mt-0.5 text-xs leading-5 text-slate-500">Catat penjualan langsung di kasir.</p>
        </div>
        {/* Cart button (mobile only) */}
        <button
          onClick={() => setShowCart(true)}
          className="relative shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#176b4d] px-3 py-2 text-xs font-bold text-white xl:hidden"
        >
          <ReceiptText size={14} />
          Transaksi
          {totalItems > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white">
              {totalItems}
            </span>
          )}
        </button>
        {/* Total (desktop) */}
        <div className="hidden rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm xl:block">
          <p className="text-xs text-slate-500">Total transaksi</p>
          <p className="text-lg font-black">{formatCurrency(totalPrice)}</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_370px]">
        {/* Menu Grid */}
        <div className="grid gap-4">
          {Array.from(groupedMenus.entries()).map(([category, items]) => (
            <section key={category}>
              <h2 className="mb-2 text-sm font-black sm:text-base">{category}</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-3">
                {items.map((menu) => {
                  const qty = cart.find((item) => item.id === menu.id)?.qty || 0
                  return (
                    <article key={menu.id} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                      <p className="text-[10px] font-semibold text-[#176b4d]">{menu.category}</p>
                      <h3 className="mt-0.5 text-sm font-black leading-tight">{menu.name}</h3>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-500">{menu.description}</p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <strong className="text-xs">{formatCurrency(menu.price)}</strong>
                        {qty ? (
                          <div className="flex items-center rounded-lg border border-slate-200">
                            <button
                              type="button"
                              onClick={() => updateQty(menu, qty - 1)}
                              className="grid h-7 w-7 place-items-center text-slate-700"
                              aria-label={`Kurangi ${menu.name}`}
                            >
                              <Minus size={13} />
                            </button>
                            <span className="grid h-7 min-w-7 place-items-center border-x border-slate-200 px-1 text-xs font-black">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(menu, qty + 1)}
                              className="grid h-7 w-7 place-items-center text-slate-700"
                              aria-label={`Tambah ${menu.name}`}
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addMenu(menu)}
                            className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#176b4d] px-2 text-[11px] font-bold text-white"
                          >
                            <Plus size={12} />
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

        {/* Form (desktop sticky) */}
        <div className="hidden xl:block">
          <form onSubmit={handleSubmit} className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:sticky xl:top-5">
            <CartForm
              cart={cart}
              totalItems={totalItems}
              totalPrice={totalPrice}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              customerName={customerName}
              setCustomerName={setCustomerName}
              tableNumber={tableNumber}
              setTableNumber={setTableNumber}
              note={note}
              setNote={setNote}
              isSubmitting={isSubmitting}
              error={error}
              successCode={successCode}
              updateQty={updateQty}
              onSubmit={handleSubmit}
            />
          </form>
        </div>
      </div>
    </section>
  )
}

function CartForm({
  cart, totalItems, totalPrice,
  paymentMethod, setPaymentMethod,
  customerName, setCustomerName,
  tableNumber, setTableNumber,
  note, setNote,
  isSubmitting, error, successCode,
  updateQty, onSubmit,
}) {
  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className="flex items-center gap-2">
        <ReceiptText className="text-[#176b4d]" size={18} />
        <h2 className="text-base font-black sm:text-lg">Transaksi</h2>
      </div>

      <label className="grid gap-1.5">
        <span className="text-xs font-bold text-slate-700">Nama pelanggan</span>
        <input
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
          placeholder="Pelanggan Offline"
        />
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs font-bold text-slate-700">Nomor meja (opsional)</span>
        <input
          value={tableNumber}
          onChange={(e) => setTableNumber(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
          placeholder="Contoh: 5"
        />
      </label>

      <fieldset>
        <legend className="text-xs font-bold text-slate-700">Pembayaran</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {paymentOptions.map((option) => {
            const Icon = option.icon
            const isSelected = paymentMethod === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setPaymentMethod(option.value)}
                className={`grid min-h-16 place-items-center gap-1 rounded-lg border px-2 py-2 text-center text-xs font-black ${
                  isSelected ? 'border-[#176b4d] bg-[#176b4d] text-white' : 'border-slate-200 text-slate-600'
                }`}
              >
                <Icon size={18} />
                <span>{option.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* Cart Items */}
      <div className="space-y-2">
        {cart.length ? (
          cart.map((item) => (
            <div key={item.id} className="grid grid-cols-[1fr_auto] gap-2 border-b border-slate-100 pb-2 text-xs sm:text-sm">
              <div>
                <p className="font-bold">{item.name}</p>
                <p className="mt-0.5 text-slate-500">{formatCurrency(item.price)} × {item.qty}</p>
              </div>
              <div className="text-right">
                <p className="font-black">{formatCurrency(item.subtotal)}</p>
                <button
                  type="button"
                  onClick={() => updateQty(item, 0)}
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-rose-600"
                >
                  <Trash2 size={11} />
                  Hapus
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Belum ada menu dipilih.</p>
        )}
      </div>

      <label className="grid gap-1.5">
        <span className="text-xs font-bold text-slate-700">Catatan</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="min-h-16 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
          placeholder="Contoh: tanpa sambal"
        />
      </label>

      <div className="space-y-1.5 border-t border-slate-200 pt-3 text-xs sm:text-sm">
        {[
          ['Total item', totalItems],
          ['Pembayaran', paymentMethod],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between">
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <div className="flex justify-between text-sm sm:text-base">
          <span>Total bayar</span>
          <strong>{formatCurrency(totalPrice)}</strong>
        </div>
      </div>

      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{error}</p> : null}
      {successCode ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
          Transaksi tersimpan: {successCode}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting || !cart.length}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#176b4d] px-4 py-2.5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        <ReceiptText size={16} />
        {isSubmitting ? 'Menyimpan...' : 'Simpan Penjualan'}
      </button>
    </form>
  )
}

const paymentOptions = [
  { value: 'Cash', label: 'Cash', icon: Banknote },
  { value: 'QRIS', label: 'QR', icon: QrCode },
  { value: 'Transfer Bank', label: 'TF Bank', icon: Landmark },
]
