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

function formatDate(value) {
  if (!value?.toDate) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(value.toDate())
}

function needsAdminFlow(order) {
  return order.orderType !== 'offline' && order.source !== 'pos_admin'
}

function isCashierSale(order) {
  return order.orderType === 'offline' || order.source === 'pos_admin'
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [activeStatus, setActiveStatus] = useState('Semua')
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')
  const [showScanner, setShowScanner] = useState(false)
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
      setError('')
    } else {
      setError(`Pesanan dengan kode ${orderCode} tidak ditemukan.`)
    }
  }

  function submitManualCode(e) {
    e.preventDefault()
    handleScan(manualCode)
    setManualCode('')
  }

  return (
    <section className="min-h-screen px-3 py-4 sm:px-4 md:px-8 md:py-6">
      {showScanner && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <h2 className="font-black text-slate-800">Scan QR Pesanan</h2>
              <button onClick={() => setShowScanner(false)} className="text-slate-500 hover:text-slate-700">
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-4">
              <QrScanner onScan={handleScan} />
              <div className="mt-4 border-t border-slate-200 pt-4">
                <p className="mb-2 text-xs font-bold text-slate-500">Atau masukkan kode manual:</p>
                <form onSubmit={submitManualCode} className="flex gap-2">
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="Contoh: BK-XXX..."
                    className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
                  />
                  <button type="submit" className="rounded-md bg-[#176b4d] px-3 py-2 text-sm font-bold text-white">
                    Cari
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-2xl font-black tracking-tight">Daftar Pesanan</h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Pantau pesanan online, QR meja, dan riwayat transaksi kasir offline.
          </p>
        </div>
        <button
          onClick={() => setShowScanner(true)}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#176b4d] px-5 py-2.5 text-sm font-black text-white hover:bg-[#12573e]"
        >
          <ScanLine size={18} />
          Scan QR Pelanggan
        </button>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {statusFilters.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveStatus(status)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${
              activeStatus === status ? 'bg-[#176b4d] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="grid content-start gap-3">
          {filteredOrders.length ? (
            filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
              Belum ada pesanan untuk filter ini.
            </div>
          )}
        </div>

        <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-5 lg:h-fit">
          {selectedOrder ? (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">Kode pesanan</p>
                  <h2 className="text-2xl font-black">{selectedOrder.orderCode}</h2>
                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                    <Clock3 size={16} />
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={selectedOrder.orderStatus} />
                  <StatusBadge status={selectedOrder.paymentStatus} />
                </div>
              </div>

              <div className="mt-5 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Nama</span>
                  <strong>{selectedOrder.customerName || '-'}</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">No WA</span>
                  <strong>{selectedOrder.customerPhone || '-'}</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Pembayaran</span>
                  <strong>{selectedOrder.paymentMethod || '-'}</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Pengiriman</span>
                  <strong>{selectedOrder.deliveryMethod || '-'}</strong>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-black">Item Pesanan</h3>
                <div className="mt-3 space-y-2">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="flex justify-between gap-3 rounded-md border border-slate-100 p-3 text-sm">
                      <div>
                        <p className="font-bold">{item.name}</p>
                        <p className="text-slate-500">{formatCurrency(item.price)} x {item.qty}</p>
                      </div>
                      <strong>{formatCurrency(item.subtotal)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                {selectedOrder.customerAddress ? (
                  <div>
                    <p className="font-bold">Alamat</p>
                    <p className="mt-1 leading-6 text-slate-600">{selectedOrder.customerAddress}</p>
                  </div>
                ) : null}
                {selectedOrder.customerMapsUrl ? (
                  <a
                    href={selectedOrder.customerMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-[#176b4d]/20 px-3 py-2 font-bold text-[#176b4d]"
                  >
                    <MapPin size={16} />
                    Buka Titik Peta
                  </a>
                ) : null}
                {selectedOrder.addressNote ? (
                  <div>
                    <p className="font-bold">Patokan</p>
                    <p className="mt-1 leading-6 text-slate-600">{selectedOrder.addressNote}</p>
                  </div>
                ) : null}
                {selectedOrder.note ? (
                  <div>
                    <p className="font-bold">Catatan</p>
                    <p className="mt-1 leading-6 text-slate-600">{selectedOrder.note}</p>
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="font-bold">Total</span>
                <strong className="text-xl">{formatCurrency(selectedOrder.totalPrice || 0)}</strong>
              </div>

              {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

              {needsAdminFlow(selectedOrder) ? (
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {orderActions.map((action) => {
                    const Icon = action.icon
                    return (
                      <button
                        key={action.status}
                        type="button"
                        onClick={() => handleStatusUpdate(action.status)}
                        disabled={isUpdating}
                        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-bold disabled:opacity-60 ${
                          action.danger ? 'bg-rose-600 text-white' : 'bg-[#176b4d] text-white'
                        }`}
                      >
                        <Icon size={18} />
                        {action.label}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={handlePaymentPaid}
                    disabled={isUpdating}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#176b4d]/20 px-4 py-2.5 text-sm font-bold text-[#176b4d] disabled:opacity-60 sm:col-span-2"
                  >
                    <Phone size={18} />
                    Tandai Pembayaran Dibayar
                  </button>
                </div>
              ) : null}

              {isCashierSale(selectedOrder) ? (
                <div className="mt-5 rounded-md bg-emerald-50 px-3 py-3 text-sm font-bold text-emerald-700">
                  Transaksi kasir offline sudah dibayar dan langsung masuk pesanan selesai.
                </div>
              ) : null}
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 p-5 text-sm text-slate-600">
              Pilih salah satu pesanan untuk melihat detail.
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}
