import { Link, useLocation, useParams } from 'react-router-dom'
import { CheckCircle2, QrCode } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency.js'

export default function OrderSuccess() {
  const { orderCode } = useParams()
  const location = useLocation()
  const order = location.state?.order

  return (
    <section className="min-h-screen bg-[#fff9f0] px-3 py-5 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-3xl rounded-lg border border-[#ead9bd] bg-white p-4 text-center shadow-sm sm:p-6">
        <CheckCircle2 className="mx-auto text-[#176b4d]" size={48} />
        <p className="mt-4 text-sm font-bold uppercase text-[#b42318]">Pesanan berhasil dibuat</p>
        <h1 className="mt-2 break-words text-2xl font-black text-[#17212b] sm:text-3xl">{orderCode}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
          Pesanan kamu sudah diterima. Simpan kode ini untuk konfirmasi pesanan dan pembayaran kepada pedagang.
        </p>

        <div className="mx-auto mt-5 grid h-40 w-40 place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 sm:mt-6 sm:h-48 sm:w-48">
          <div>
            <QrCode className="mx-auto text-[#176b4d]" size={58} />
            <p className="mt-2 text-xs font-bold text-slate-500">QR pembayaran</p>
          </div>
        </div>

        {order ? (
          <div className="mt-5 rounded-lg bg-[#fff9f0] p-3 text-left text-sm sm:mt-6 sm:p-4 sm:text-base">
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">Nama</span>
              <strong>{order.customerName}</strong>
            </div>
            <div className="mt-2 flex justify-between gap-4">
              <span className="text-slate-600">Metode bayar</span>
              <strong>{order.paymentMethod}</strong>
            </div>
            <div className="mt-2 flex justify-between gap-4">
              <span className="text-slate-600">Total</span>
              <strong>{formatCurrency(order.totalPrice)}</strong>
            </div>
          </div>
        ) : null}

        <div className="mt-5 flex justify-center sm:mt-6">
          <Link to="/" className="rounded-md bg-[#176b4d] px-4 py-2.5 text-sm font-bold text-white sm:px-5 sm:py-3">
            Kembali ke Website
          </Link>
        </div>
      </div>
    </section>
  )
}
