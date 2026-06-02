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
    <section className="min-h-screen px-3 py-4 sm:px-4 md:px-8 md:py-6">
      <div>
        <p className="text-sm font-semibold text-[#176b4d]">POS Admin</p>
        <h1 className="text-2xl font-black tracking-tight">Laporan Penjualan</h1>
        <p className="mt-1 text-sm leading-6 text-slate-600">Rekap awal dari pesanan dengan status Selesai.</p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Pesanan selesai</p>
          <p className="mt-1 text-3xl font-black">{completedOrders.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:col-span-2">
          <p className="text-sm text-slate-500">Total omzet</p>
          <p className="mt-1 text-3xl font-black">{formatCurrency(totalRevenue)}</p>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <h2 className="font-black">Rekap Harian</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {dailyRows.map((row) => (
            <div key={row.date} className="grid gap-2 p-4 text-sm sm:grid-cols-3 sm:items-center">
              <p className="font-bold">{row.date}</p>
              <p className="text-slate-600">{row.orders} pesanan</p>
              <p className="font-black sm:text-right">{formatCurrency(row.revenue)}</p>
            </div>
          ))}
          {!dailyRows.length ? (
            <div className="p-5 text-sm text-slate-600">Belum ada pesanan selesai.</div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
