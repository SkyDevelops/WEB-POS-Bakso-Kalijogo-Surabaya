const tone = {
  Menunggu: 'bg-amber-100 text-amber-800',
  Dikonfirmasi: 'bg-emerald-100 text-emerald-800',
  Diproses: 'bg-blue-100 text-blue-800',
  Selesai: 'bg-emerald-100 text-emerald-800',
  Ditolak: 'bg-rose-100 text-rose-800',
  Dibatalkan: 'bg-red-100 text-red-800',
  'Belum Dibayar': 'bg-amber-100 text-amber-800',
  Dibayar: 'bg-emerald-100 text-emerald-800',
}

export default function StatusBadge({ status = 'Menunggu' }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone[status] || tone.Menunggu}`}>
      {status}
    </span>
  )
}
