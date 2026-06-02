import { Link, useLocation, useParams } from 'react-router-dom'
import { CheckCircle2, MessageCircle, UtensilsCrossed } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { restaurantProfile } from '../data.js'
import { formatCurrency } from '../utils/formatCurrency.js'

function buildSellerWhatsAppUrl(order, orderCode) {
  if (!order) {
    return restaurantProfile.whatsappUrl
  }

  const itemLines = order.items
    ?.map((item) => `- ${item.name} x${item.qty} = ${formatCurrency(item.subtotal)}`)
    .join('\n') || '-'

  const message = [
    `Halo ${restaurantProfile.name}, saya ingin konfirmasi pesanan:`,
    '',
    `Kode: ${orderCode}`,
    `Nama: ${order.customerName}`,
    `No WA: ${order.customerPhone}`,
    `Pembayaran: ${order.paymentMethod}`,
    `Pengiriman: ${order.deliveryMethod}`,
    '',
    'Pesanan:',
    itemLines,
    '',
    `Total: ${formatCurrency(order.totalPrice)}`,
    order.customerAddress ? `Alamat: ${order.customerAddress}` : '',
    order.customerMapsUrl ? `Titik peta: ${order.customerMapsUrl}` : '',
    order.addressNote ? `Patokan: ${order.addressNote}` : '',
    order.note ? `Catatan pesanan: ${order.note}` : '',
    '',
    'Mohon konfirmasi ketersediaan pesanan.',
    `Penjual balas: KONFIRMASI ${orderCode} jika tersedia.`,
    `Penjual balas: TOLAK ${orderCode} jika menu habis/tidak tersedia.`,
    '',
    'Jika dikonfirmasi, mohon kirim QRIS/rekening pembayaran.',
  ].filter(Boolean).join('\n')

  const separator = restaurantProfile.whatsappUrl.includes('?') ? '&' : '?'
  return `${restaurantProfile.whatsappUrl}${separator}text=${encodeURIComponent(message)}`
}

export default function OrderSuccess() {
  const { orderCode } = useParams()
  const location = useLocation()
  const order = location.state?.order
  const sellerWhatsAppUrl = buildSellerWhatsAppUrl(order, orderCode)

  if (order?.orderType === 'dine_in') {
    const isCash = order.paymentMethod === 'Cash di Kasir'
    return (
      <section className="min-h-screen bg-[#f4efe2] px-3 py-5 sm:px-4 sm:py-8">
        <div className="mx-auto max-w-lg rounded-lg border border-[#d8c8aa] bg-[#fffaf0] p-5 text-center shadow-sm sm:p-8">
          <UtensilsCrossed className="mx-auto mb-4 text-[#2f6b4f]" size={40} />
          <p className="text-sm font-bold uppercase tracking-wide text-[#8f6b2f]">Meja {order.tableNumber}</p>
          <h1 className="mt-2 text-2xl font-black text-[#2f291f] sm:text-3xl">Pesanan Berhasil Dibuat</h1>
          
          {isCash ? (
            <div className="mt-6">
              <p className="mb-4 text-base leading-6 text-[#6d6252]">
                Tunjukkan QR Code ini ke kasir untuk mengonfirmasi pesanan dan melakukan pembayaran tunai.
              </p>
              <div className="mx-auto flex w-fit flex-col items-center justify-center rounded-xl border-2 border-slate-800 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-lg font-black text-slate-800">{orderCode}</h2>
                <QRCodeSVG value={orderCode} size={180} level="M" />
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <p className="mb-4 text-base leading-6 text-[#6d6252]">
                Pesanan Anda telah masuk dan segera diproses. Berikut struk online Anda.
              </p>
              <div className="rounded-lg border border-dashed border-[#d8c8aa] bg-[#f4efe2] p-4 text-left">
                <div className="flex justify-between border-b border-[#d8c8aa] pb-3 text-sm">
                  <span className="font-bold text-[#6d6252]">Status Pesanan</span>
                  <strong className="text-[#2f6b4f]">{order.orderStatus}</strong>
                </div>
                <div className="flex justify-between border-b border-[#d8c8aa] py-3 text-sm">
                  <span className="font-bold text-[#6d6252]">Pembayaran</span>
                  <strong className="text-[#2f291f]">{order.paymentMethod}</strong>
                </div>
                <div className="flex justify-between py-3 text-sm">
                  <span className="font-bold text-[#6d6252]">Kode Pesanan</span>
                  <strong className="text-[#2f291f]">{orderCode}</strong>
                </div>
                <div className="mt-2 text-sm text-[#6d6252]">
                  Silakan selesaikan pembayaran ke rekening / QRIS kasir. Kasir akan segera memproses pesanan Anda.
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 rounded-lg bg-[#eadfca] p-4 text-left text-sm">
            <h3 className="mb-3 font-black text-[#2f291f]">Detail Pesanan</h3>
            <div className="space-y-2">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between gap-3 text-sm">
                  <div>
                    <span className="font-bold text-[#2f291f]">{item.name}</span>
                    <p className="text-[#7a6f5c]">{formatCurrency(item.price)} x {item.qty}</p>
                  </div>
                  <strong className="text-[#2f291f]">{formatCurrency(item.subtotal)}</strong>
                </div>
              ))}
            </div>
            {order.note && (
              <div className="mt-3 border-t border-[#d8c8aa] pt-3 text-sm">
                <span className="font-bold text-[#6d6252]">Catatan: </span>
                <span className="text-[#2f291f]">{order.note}</span>
              </div>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-[#d8c8aa] pt-3">
              <span className="font-black text-[#2f291f]">Total Tagihan</span>
              <strong className="text-lg text-[#2f291f]">{formatCurrency(order.totalPrice)}</strong>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <Link to={`/meja/${order.tableNumber}`} className="w-full rounded-md bg-[#2f6b4f] px-5 py-3 text-sm font-bold text-[#fffaf0] hover:bg-[#20523b] sm:w-auto">
              Kembali ke Menu
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#f4efe2] px-3 py-5 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-3xl rounded-lg border border-[#d8c8aa] bg-[#fffaf0] p-4 text-center shadow-sm sm:p-6">
        <CheckCircle2 className="mx-auto text-[#2f6b4f]" size={48} />
        <p className="mt-4 text-sm font-bold uppercase text-[#8f6b2f]">Pesanan menunggu konfirmasi</p>
        <h1 className="mt-2 break-words text-2xl font-black text-[#2f291f] sm:text-3xl">{orderCode}</h1>
        <p className="mt-3 text-base leading-7 text-[#6d6252]">
          Pesanan kamu sudah dibuat. Kirim detail pesanan ke WhatsApp penjual, lalu tunggu balasan konfirmasi sebelum melakukan pembayaran.
        </p>

        <div className="mx-auto mt-5 max-w-xl rounded-lg border border-[#d8c8aa] bg-[#f4efe2] p-4 text-left sm:mt-6">
          <p className="font-black text-[#2f291f]">Status: menunggu jawaban penjual</p>
          <p className="mt-2 text-sm leading-6 text-[#6d6252]">
            Penjual akan membalas WhatsApp dengan <strong>KONFIRMASI</strong> jika pesanan tersedia, atau <strong>TOLAK</strong> jika ada menu yang habis. QRIS/rekening dikirim setelah pesanan dikonfirmasi.
          </p>
        </div>

        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={sellerWhatsAppUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#2f6b4f] px-5 py-3 text-sm font-bold text-white"
          >
            <MessageCircle size={18} />
            Kirim Pesanan ke WhatsApp
          </a>
        </div>

        {order ? (
          <div className="mt-5 rounded-lg bg-[#eadfca] p-3 text-left text-sm sm:mt-6 sm:p-4 sm:text-base">
            <div className="flex justify-between gap-4">
              <span className="text-[#6d6252]">Nama</span>
              <strong>{order.customerName}</strong>
            </div>
            <div className="mt-2 flex justify-between gap-4">
              <span className="text-[#6d6252]">Metode bayar</span>
              <strong>{order.paymentMethod}</strong>
            </div>
            <div className="mt-2 flex justify-between gap-4">
              <span className="text-[#6d6252]">Pengiriman</span>
              <strong>{order.deliveryMethod || 'Belum dipilih'}</strong>
            </div>
            {order.customerAddress ? (
              <div className="mt-3 border-t border-[#d8c8aa] pt-3">
                <span className="text-[#6d6252]">Alamat pembeli</span>
                <p className="mt-1 font-bold text-[#2f291f]">{order.customerAddress}</p>
              </div>
            ) : null}
            {order.customerMapsUrl ? (
              <div className="mt-3">
                <span className="text-[#6d6252]">Lokasi peta pembeli</span>
                <a
                  href={order.customerMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex rounded-md border border-[#2f6b4f]/25 px-3 py-2 text-sm font-bold text-[#2f6b4f]"
                >
                  Buka Lokasi Pembeli
                </a>
              </div>
            ) : null}
            {order.addressNote ? (
              <div className="mt-3">
                <span className="text-[#6d6252]">Patokan alamat</span>
                <p className="mt-1 font-bold text-[#2f291f]">{order.addressNote}</p>
              </div>
            ) : null}
            <div className="mt-2 flex justify-between gap-4">
              <span className="text-[#6d6252]">Total</span>
              <strong>{formatCurrency(order.totalPrice)}</strong>
            </div>
          </div>
        ) : null}

        <div className="mt-5 flex justify-center sm:mt-6">
          <Link to="/" className="rounded-md bg-[#2f6b4f] px-4 py-2.5 text-sm font-bold text-[#fffaf0] sm:px-5 sm:py-3">
            Kembali
          </Link>
        </div>
      </div>
    </section>
  )
}
