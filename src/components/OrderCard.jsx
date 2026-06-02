import StatusBadge from './StatusBadge.jsx'
import { formatCurrency } from '../utils/formatCurrency.js'

export default function OrderCard({ order, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(order)}
      className="w-full rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{order.orderCode}</h3>
          <p className="text-sm text-slate-500">{order.customerName || 'Pelanggan'}</p>
        </div>
        <StatusBadge status={order.orderStatus} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600">
        <p>{order.deliveryMethod || order.orderType}</p>
        <p>Bayar: {order.paymentMethod}</p>
        <p>Meja: {order.tableNumber || '-'}</p>
        <p className="font-semibold text-slate-900">{formatCurrency(order.totalPrice || 0)}</p>
      </div>
    </button>
  )
}
