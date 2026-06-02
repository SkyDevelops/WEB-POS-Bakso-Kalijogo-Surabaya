import { useEffect, useState } from 'react'
import { listenOrders } from '../../services/orderService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function getDateKey(value) {
  if (!value?.toDate) return 'Tanggal belum tersedia'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(value.toDate())
}

export default function Reports() {
  const [orders, setOrders] = useState([])

  useEffect(() => listenOrders(setOrders), [])

  const completedOrders = orders.filter((order) => order.orderStatus === 'Selesai')
  const totalRevenue = completedOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0)

  const groupedRows = new Map()
  completedOrders.forEach((order) => {
    const key = getDateKey(order.createdAt)
    const current = groupedRows.get(key) || { date: key, orders: 0, revenue: 0 }
    groupedRows.set(key, {
      ...current,
      orders: current.orders + 1,
      revenue: current.revenue + (order.totalPrice || 0),
    })
  })

  const dailyRows = Array.from(groupedRows.values())

  return (
    <section className="min-h-screen px-3 py-3 sm:px-5 md:px-8 md:py-6">
      {/* Header */}
      <div className="mb-4">
        <p className="text-xs font-semibold text-[#176b4d]">POS Admin</p>
        <h1 className="text-xl font-black tracking-tight sm:text-2xl">Laporan Penjualan</h1>
        <p className="mt-0.5 text-xs leading-5 text-slate-500">Rekap pesanan dengan status Selesai.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
          <p className="text-xs text-slate-500">Pesanan selesai</p>
          <p className="mt-0.5 text-2xl font-black sm:text-3xl">{completedOrders.length}</p>
        </div>
        <div className="col-span-1 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:col-span-2 sm:p-4">
          <p className="text-xs text-slate-500">Total omzet</p>
          <p className="mt-0.5 text-2xl font-black text-[#176b4d] sm:text-3xl">{formatCurrency(totalRevenue)}</p>
        </div>
      </div>

      {/* Daily Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-black sm:text-base">Rekap Harian</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {dailyRows.map((row) => (
            <div key={row.date} className="px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold">{row.date}</p>
                <p className="text-sm font-black text-[#176b4d]">{formatCurrency(row.revenue)}</p>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">{row.orders} pesanan selesai</p>
            </div>
          ))}
          {!dailyRows.length ? (
            <div className="px-4 py-5 text-xs text-slate-500 sm:text-sm">Belum ada pesanan selesai.</div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
