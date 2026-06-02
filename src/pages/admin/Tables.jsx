import { useState } from 'react'
import { Printer } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

export default function Tables() {
  const [tableCount, setTableCount] = useState(20)
  
  // Arahkan ke port 5175 untuk server QR
  const defaultOrigin = window.location.origin.replace(':5174', ':5175').replace(':4174', ':4175')
  const [baseUrl, setBaseUrl] = useState(defaultOrigin)

  const handlePrint = () => {
    window.print()
  }

  return (
    <section className="min-h-screen px-3 py-4 sm:px-4 md:px-8 md:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between print:hidden">
        <div>
          <p className="text-sm font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-2xl font-black tracking-tight">QR Meja</h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Cetak QR Code untuk ditaruh di masing-masing meja. Pelanggan bisa scan untuk pesan langsung dari meja.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
            Link Web/IP:
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://192.168.1.x:5175"
              className="w-56 rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
            Jumlah Meja:
            <input
              type="number"
              min="1"
              max="200"
              value={tableCount}
              onChange={(e) => setTableCount(Number(e.target.value))}
              className="w-20 rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
            />
          </label>
          <button
            onClick={handlePrint}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#176b4d] px-5 py-2 text-sm font-black text-white hover:bg-[#12573e]"
          >
            <Printer size={18} />
            Cetak QR
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 print:mt-0 print:grid-cols-4 print:gap-6">
        {Array.from({ length: tableCount }).map((_, i) => {
          const tableNumber = i + 1
          const url = `${baseUrl.replace(/\/$/, '')}/meja/${tableNumber}`
          return (
            <div
              key={tableNumber}
              className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm print:break-inside-avoid print:border-2 print:border-slate-800 print:shadow-none"
            >
              <h2 className="text-xl font-black text-slate-800">MEJA {tableNumber}</h2>
              <QRCodeSVG value={url} size={140} level="M" includeMargin={false} />
              <p className="text-center text-[10px] font-bold text-slate-500 print:text-slate-800">
                Scan untuk<br />Pesan & Bayar
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
