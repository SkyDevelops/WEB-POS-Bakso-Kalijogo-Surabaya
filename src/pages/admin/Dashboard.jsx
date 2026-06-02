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
    <section className="min-h-screen px-3 py-4 sm:px-4 md:px-8 md:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-2xl font-black tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">Ringkasan pesanan online, QR meja, dan omzet hari ini.</p>
        </div>
        <Link to="/admin/orders" className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#176b4d] px-4 py-2.5 text-sm font-bold text-white">
          Buka Pesanan
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className={`grid h-10 w-10 place-items-center rounded-md ${card.tone}`}>
                <Icon size={20} />
              </div>
              <p className="mt-4 text-sm text-slate-500">{card.label}</p>
              <p className="mt-1 text-3xl font-black">{card.value}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">Omzet selesai hari ini</p>
        <p className="mt-1 text-3xl font-black">{formatCurrency(summary.todayRevenue)}</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">Dihitung dari pesanan dengan status Selesai pada tanggal hari ini.</p>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-black">Pesanan Aktif Terbaru</h2>
          <Link to="/admin/orders" className="text-sm font-bold text-[#176b4d]">Lihat semua</Link>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {latestAdminFlowOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
          {!latestAdminFlowOrders.length ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
              Belum ada pesanan online atau QR meja yang perlu diproses.
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
