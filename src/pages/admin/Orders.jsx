import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock3, MapPin, Phone, RefreshCw, ScanLine, XCircle } from 'lucide-react'
import OrderCard from '../../components/OrderCard.jsx'
import QrScanner from '../../components/QrScanner.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { listenOrders, updateOrderStatus, updatePaymentStatus } from '../../services/orderService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

const statusFilters = ['Semua', 'Menunggu', 'Dikonfirmasi', 'Diproses', 'Selesai', 'Ditolak']

const orderActions = [
  { label: 'Konfirmasi', status: 'Dikonfirmasi', icon: CheckCircle2 },
  { label: 'Proses', status: 'Diproses', icon: RefreshCw },
  { label: 'Selesai', status: 'Selesai', icon: CheckCircle2 },
  { label: 'Tolak', status: 'Ditolak', icon: XCircle, danger: true },
]

function needsAdminFlow(order) {
  return order.orderType !== 'offline' && order.source !== 'pos_admin'
}

function isCashierSale(order) {
  return order.orderType === 'offline' || order.source === 'pos_admin'
}

function formatDate(value) {
  if (!value?.toDate) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(value.toDate())
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [activeStatus, setActiveStatus] = useState('Semua')
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')
  const [showScanner, setShowScanner] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [manualCode, setManualCode] = useState('')

  useEffect(() => {
    const unsubscribe = listenOrders((incomingOrders) => {
      setOrders(incomingOrders)
      setSelectedOrder((current) => {
        if (!current) return incomingOrders[0] || null
        return incomingOrders.find((order) => order.id === current.id) || incomingOrders[0] || null
      })
    })
    return unsubscribe
  }, [])

  const filteredOrders = useMemo(() => {
    if (activeStatus === 'Semua') return orders
    return orders.filter((order) => order.orderStatus === activeStatus)
  }, [activeStatus, orders])

  async function handleStatusUpdate(orderStatus) {
    if (!selectedOrder) return
    setIsUpdating(true)
    setError('')
    try {
      await updateOrderStatus(selectedOrder.id, orderStatus)
    } catch (err) {
      setError(err.message || 'Gagal mengubah status pesanan.')
    } finally {
      setIsUpdating(false)
    }
  }

  async function handlePaymentPaid() {
    if (!selectedOrder) return
    setIsUpdating(true)
    setError('')
    try {
      await updatePaymentStatus(selectedOrder.id, 'Dibayar')
    } catch (err) {
      setError(err.message || 'Gagal mengubah status pembayaran.')
    } finally {
      setIsUpdating(false)
    }
  }

  function handleScan(decodedText) {
    if (!decodedText) return
    const orderCode = decodedText.trim()
    const foundOrder = orders.find((o) => o.orderCode === orderCode)
    if (foundOrder) {
      setSelectedOrder(foundOrder)
      setActiveStatus('Semua')
      setShowScanner(false)
      setShowDetail(true)
      setError('')
    } else {
      setError(`Pesanan kode ${orderCode} tidak ditemukan.`)
    }
  }

  function submitManualCode(e) {
    e.preventDefault()
    handleScan(manualCode)
    setManualCode('')
  }

  function selectAndOpenDetail(order) {
    setSelectedOrder(order)
    setShowDetail(true)
  }

  return (
    <section className="min-h-screen px-3 py-3 sm:px-5 md:px-8 md:py-6">
      {/* QR Scanner Modal */}
      {showScanner && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-sm font-black text-slate-800">Scan QR Pesanan</h2>
              <button onClick={() => setShowScanner(false)} className="rounded-full p-1 hover:bg-slate-100">
                <XCircle size={20} className="text-slate-500" />
              </button>
            </div>
            <div className="p-4">
              <QrScanner onScan={handleScan} />
              <div className="mt-3 border-t border-slate-200 pt-3">
                <p className="mb-2 text-xs font-bold text-slate-500">Atau masukkan kode manual:</p>
                <form onSubmit={submitManualCode} className="flex gap-2">
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="Contoh: BKJ-..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
                  />
                  <button type="submit" className="rounded-lg bg-[#176b4d] px-3 py-2 text-sm font-bold text-white">
                    Cari
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Drawer (mobile) */}
      {showDetail && selectedOrder && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setShowDetail(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
            <OrderDetailContent
              order={selectedOrder}
              error={error}
              isUpdating={isUpdating}
              onStatusUpdate={handleStatusUpdate}
              onPaymentPaid={handlePaymentPaid}
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-xl font-black tracking-tight sm:text-2xl">Daftar Pesanan</h1>
          <p className="mt-0.5 text-xs leading-5 text-slate-500">Pesanan online, QR meja & kasir.</p>
        </div>
        <button
          onClick={() => setShowScanner(true)}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#176b4d] px-3 py-2 text-xs font-bold text-white sm:gap-2 sm:px-4 sm:text-sm"
        >
          <ScanLine size={15} />
          <span>Scan QR</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {statusFilters.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveStatus(status)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
              activeStatus === status ? 'bg-[#176b4d] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Content: 2-col desktop, 1-col mobile */}
      <div className="grid gap-3 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Order List */}
        <div className="grid content-start gap-2">
          {filteredOrders.length ? (
            filteredOrders.map((order) => (
              <div key={order.id} onClick={() => selectAndOpenDetail(order)}>
                <OrderCard order={order} onSelect={selectAndOpenDetail} />
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500 sm:text-sm">
              Belum ada pesanan untuk filter ini.
            </div>
          )}
        </div>

        {/* Detail Panel (desktop only) */}
        <aside className="hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:block lg:sticky lg:top-5 lg:h-fit">
          {selectedOrder ? (
            <OrderDetailContent
              order={selectedOrder}
              error={error}
              isUpdating={isUpdating}
              onStatusUpdate={handleStatusUpdate}
              onPaymentPaid={handlePaymentPaid}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
              Pilih pesanan untuk melihat detail.
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}

function OrderDetailContent({ order, error, isUpdating, onStatusUpdate, onPaymentPaid }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-400">Kode pesanan</p>
          <h2 className="text-lg font-black leading-tight sm:text-xl">{order.orderCode}</h2>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
            <Clock3 size={12} />
            {order.createdAt?.toDate
              ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(order.createdAt.toDate())
              : '-'}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={order.orderStatus} />
          <StatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="mt-3 grid gap-2 rounded-lg bg-slate-50 p-3 text-xs sm:text-sm">
        {[
          ['Nama', order.customerName || '-'],
          ['No WA', order.customerPhone || '-'],
          ['Pembayaran', order.paymentMethod || '-'],
          ['Pengiriman', order.deliveryMethod || '-'],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <span className="text-slate-500">{label}</span>
            <strong className="text-right">{value}</strong>
          </div>
        ))}
      </div>

      <div className="mt-3">
        <h3 className="text-xs font-black uppercase tracking-wide text-slate-400">Item Pesanan</h3>
        <div className="mt-2 space-y-1.5">
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2 text-xs sm:text-sm">
              <div>
                <p className="font-bold">{item.name}</p>
                <p className="text-slate-400">{formatCurrency(item.price)} × {item.qty}</p>
              </div>
              <strong className="shrink-0">{formatCurrency(item.subtotal)}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-2 text-xs sm:text-sm">
        {order.customerAddress ? (
          <div>
            <p className="font-bold">Alamat</p>
            <p className="mt-0.5 leading-5 text-slate-500">{order.customerAddress}</p>
          </div>
        ) : null}
        {order.customerMapsUrl ? (
          <a
            href={order.customerMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#176b4d]/20 px-3 py-1.5 text-xs font-bold text-[#176b4d]"
          >
            <MapPin size={14} />
            Buka Titik Peta
          </a>
        ) : null}
        {order.addressNote ? (
          <div>
            <p className="font-bold">Patokan</p>
            <p className="mt-0.5 text-slate-500">{order.addressNote}</p>
          </div>
        ) : null}
        {order.note ? (
          <div>
            <p className="font-bold">Catatan</p>
            <p className="mt-0.5 text-slate-500">{order.note}</p>
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
        <span className="text-sm font-bold">Total</span>
        <strong className="text-base sm:text-lg">{formatCurrency(order.totalPrice || 0)}</strong>
      </div>

      {error ? <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{error}</p> : null}

      {needsAdminFlow(order) ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {orderActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.status}
                type="button"
                onClick={() => onStatusUpdate(action.status)}
                disabled={isUpdating}
                className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-60 sm:text-sm ${
                  action.danger ? 'bg-rose-600 text-white' : 'bg-[#176b4d] text-white'
                }`}
              >
                <Icon size={15} />
                {action.label}
              </button>
            )
          })}
          <button
            type="button"
            onClick={onPaymentPaid}
            disabled={isUpdating}
            className="col-span-2 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#176b4d]/20 px-3 py-2 text-xs font-bold text-[#176b4d] disabled:opacity-60 sm:text-sm"
          >
            <Phone size={15} />
            Tandai Pembayaran Dibayar
          </button>
        </div>
      ) : null}

      {isCashierSale(order) ? (
        <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 sm:text-sm">
          Transaksi kasir offline sudah dibayar dan langsung selesai.
        </div>
      ) : null}
    </>
  )
}
