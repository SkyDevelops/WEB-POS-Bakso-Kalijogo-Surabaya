import { useState } from 'react'
import { Printer } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

export default function Tables() {
  const [tableCount, setTableCount] = useState(20)

  const defaultOrigin = window.location.origin.replace(':5174', ':5175').replace(':4174', ':4175')
  const [baseUrl, setBaseUrl] = useState(defaultOrigin)

  const handlePrint = () => window.print()

  return (
    <section className="min-h-screen px-3 py-3 sm:px-5 md:px-8 md:py-6">
      {/* Header */}
      <div className="mb-4 print:hidden">
        <p className="text-xs font-semibold text-[#176b4d]">POS Admin</p>
        <h1 className="text-xl font-black tracking-tight sm:text-2xl">QR Meja</h1>
        <p className="mt-0.5 text-xs leading-5 text-slate-500">
          Cetak QR Code untuk ditaruh di masing-masing meja.
        </p>
      </div>

      {/* Controls */}
      <div className="mb-4 grid gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 print:hidden">
        <label className="grid gap-1.5">
          <span className="text-xs font-bold text-slate-700">Link Web / IP Server</span>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="http://192.168.1.x:5175"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
          />
        </label>
        <div className="flex items-end gap-3">
          <label className="grid flex-1 gap-1.5">
            <span className="text-xs font-bold text-slate-700">Jumlah Meja</span>
            <input
              type="number"
              min="1"
              max="200"
              value={tableCount}
              onChange={(e) => setTableCount(Number(e.target.value))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
            />
          </label>
          <button
            onClick={handlePrint}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#176b4d] px-4 text-sm font-bold text-white hover:bg-[#12573e]"
          >
            <Printer size={16} />
            Cetak QR
          </button>
        </div>
      </div>

      {/* QR Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 print:mt-0 print:grid-cols-4 print:gap-6">
        {Array.from({ length: tableCount }).map((_, i) => {
          const tableNumber = i + 1
          const url = `${baseUrl.replace(/\/$/, '')}/meja/${tableNumber}`
          return (
            <div
              key={tableNumber}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm print:break-inside-avoid print:border-2 print:border-slate-800 print:p-5 print:shadow-none"
            >
              <h2 className="text-base font-black text-slate-800 sm:text-lg">MEJA {tableNumber}</h2>
              <QRCodeSVG value={url} size={110} level="M" includeMargin={false} />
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
