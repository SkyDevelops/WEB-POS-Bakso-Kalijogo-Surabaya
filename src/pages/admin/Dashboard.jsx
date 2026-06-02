import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock3, ReceiptText, XCircle } from 'lucide-react'
import OrderCard from '../../components/OrderCard.jsx'
import { listenOrders } from '../../services/orderService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function isToday(value) {
  if (!value?.toDate) return false
  const date = value.toDate()
  const now = new Date()
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate()
}

function needsAdminFlow(order) {
  return order.orderType !== 'offline' && order.source !== 'pos_admin'
}

export default function Dashboard() {
  const [orders, setOrders] = useState([])

  useEffect(() => listenOrders(setOrders), [])

  const summary = useMemo(() => {
    const todayOrders = orders.filter((order) => isToday(order.createdAt))
    const adminFlowOrders = orders.filter(needsAdminFlow)
    return {
      waiting: adminFlowOrders.filter((order) => order.orderStatus === 'Menunggu').length,
      confirmed: adminFlowOrders.filter((order) => order.orderStatus === 'Dikonfirmasi').length,
      processing: adminFlowOrders.filter((order) => order.orderStatus === 'Diproses').length,
      rejected: adminFlowOrders.filter((order) => order.orderStatus === 'Ditolak').length,
      todayRevenue: todayOrders
        .filter((order) => order.orderStatus === 'Selesai')
        .reduce((sum, order) => sum + (order.totalPrice || 0), 0),
    }
  }, [orders])

  const cards = [
    { label: 'Menunggu', value: summary.waiting, icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Dikonfirmasi', value: summary.confirmed, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Diproses', value: summary.processing, icon: ReceiptText, tone: 'bg-blue-50 text-blue-700' },
    { label: 'Ditolak', value: summary.rejected, icon: XCircle, tone: 'bg-rose-50 text-rose-700' },
  ]
  const latestAdminFlowOrders = orders.filter(needsAdminFlow).slice(0, 4)

  return (
    <section className="min-h-screen px-3 py-3 sm:px-5 md:px-8 md:py-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-xl font-black tracking-tight sm:text-2xl">Dashboard</h1>
          <p className="mt-0.5 text-xs leading-5 text-slate-500 sm:text-sm">Ringkasan pesanan & omzet hari ini.</p>
        </div>
        <Link
          to="/admin/orders"
          className="shrink-0 inline-flex items-center justify-center rounded-lg bg-[#176b4d] px-3 py-2 text-xs font-bold text-white sm:px-4 sm:text-sm"
        >
          Buka Pesanan
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
              <div className={`grid h-8 w-8 place-items-center rounded-lg ${card.tone}`}>
                <Icon size={16} />
              </div>
              <p className="mt-2.5 text-xs text-slate-500 sm:text-sm">{card.label}</p>
              <p className="mt-0.5 text-2xl font-black sm:text-3xl">{card.value}</p>
            </div>
          )
        })}
      </div>

      {/* Omzet */}
      <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <p className="text-xs text-slate-500 sm:text-sm">Omzet selesai hari ini</p>
        <p className="mt-0.5 text-2xl font-black text-[#176b4d] sm:text-3xl">{formatCurrency(summary.todayRevenue)}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">Pesanan dengan status Selesai pada tanggal hari ini.</p>
      </div>

      {/* Pesanan Terbaru */}
      <div className="mt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-black sm:text-base">Pesanan Aktif Terbaru</h2>
          <Link to="/admin/orders" className="text-xs font-bold text-[#176b4d] sm:text-sm">
            Lihat semua
          </Link>
        </div>
        <div className="grid gap-2.5 lg:grid-cols-2">
          {latestAdminFlowOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
          {!latestAdminFlowOrders.length ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500 sm:text-sm">
              Belum ada pesanan online atau QR meja yang perlu diproses.
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
