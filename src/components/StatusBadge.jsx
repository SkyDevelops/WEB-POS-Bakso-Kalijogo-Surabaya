const tone = {
  Menunggu: 'bg-amber-100 text-amber-800',
  Diproses: 'bg-blue-100 text-blue-800',
  Selesai: 'bg-emerald-100 text-emerald-800',
  Dibatalkan: 'bg-red-100 text-red-800',
}

export default function StatusBadge({ status = 'Menunggu' }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone[status] || tone.Menunggu}`}>
      {status}
    </span>
  )
}
