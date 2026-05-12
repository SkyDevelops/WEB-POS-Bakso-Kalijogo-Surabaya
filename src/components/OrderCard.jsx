import StatusBadge from './StatusBadge.jsx'

export default function OrderCard({ order }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{order.orderCode}</h3>
          <p className="text-sm text-slate-500">{order.customerName || 'Pelanggan'}</p>
        </div>
        <StatusBadge status={order.orderStatus} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600">
        <p>Jenis: {order.orderType}</p>
        <p>Bayar: {order.paymentMethod}</p>
        <p>Meja: {order.tableNumber || '-'}</p>
        <p>Total: {order.totalLabel}</p>
      </div>
    </article>
  )
}
