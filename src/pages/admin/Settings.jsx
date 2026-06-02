import { useEffect, useState } from 'react'
import { Bell, Building2, Clock3, CreditCard, ReceiptText, Save, Settings as SettingsIcon } from 'lucide-react'

const storageKey = 'baksoKalijogoPosSettings'

const defaultSettings = {
  businessName: 'Bakso Kalijogo',
  address: 'Jl. Simo Kalangan, Surabaya',
  phone: '6281234567890',
  openHours: '09.00 - 20.00 WIB',
  cashierName: 'Admin Kasir',
  qrisName: 'QRIS Bakso Kalijogo',
  bankAccount: 'BCA 0000000000 a.n. Bakso Kalijogo',
  printReceipt: true,
  receiptLogoUrl: '',
  receiptAddress: 'Jl. Simo Kalangan, Surabaya',
  receiptFontFamily: 'monospace',
  receiptFontSize: 12,
  receiptLineHeight: 1.35,
  receiptItemSpacing: 6,
  receiptWidth: 58,
  receiptFooter: 'Terima kasih sudah membeli di Bakso Kalijogo.',
  receiptQrType: 'history',
  receiptQrUrl: '',
  taxEnabled: false,
  taxPercent: 0,
  serviceEnabled: false,
  servicePercent: 0,
  lowStockAlert: true,
  newOrderSound: true,
  autoFinishOfflineSale: true,
}

function readSettings() {
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }
  } catch {
    return defaultSettings
  }
}

const sections = [
  { title: 'Profil Usaha', icon: Building2, fields: ['businessName', 'address', 'phone'] },
  { title: 'Operasional', icon: Clock3, fields: ['openHours', 'cashierName'] },
  { title: 'Pembayaran', icon: CreditCard, fields: ['qrisName', 'bankAccount'] },
  {
    title: 'Struk',
    icon: ReceiptText,
    fields: [
      'printReceipt',
      'receiptLogoUrl',
      'receiptAddress',
      'receiptFontFamily',
      'receiptFontSize',
      'receiptLineHeight',
      'receiptItemSpacing',
      'receiptWidth',
      'receiptFooter',
      'receiptQrType',
      'receiptQrUrl',
    ],
  },
  { title: 'Pajak dan Biaya', icon: SettingsIcon, fields: ['taxEnabled', 'taxPercent', 'serviceEnabled', 'servicePercent'] },
  { title: 'Notifikasi', icon: Bell, fields: ['lowStockAlert', 'newOrderSound', 'autoFinishOfflineSale'] },
]

const labels = {
  businessName: 'Nama usaha',
  address: 'Alamat',
  phone: 'Nomor WhatsApp',
  openHours: 'Jam buka',
  cashierName: 'Nama kasir default',
  qrisName: 'Nama QRIS',
  bankAccount: 'Rekening transfer',
  printReceipt: 'Cetak struk setelah transaksi',
  receiptLogoUrl: 'Logo usaha',
  receiptAddress: 'Alamat di struk',
  receiptFontFamily: 'Font struk',
  receiptFontSize: 'Ukuran font',
  receiptLineHeight: 'Jarak baris',
  receiptItemSpacing: 'Jarak antar item',
  receiptWidth: 'Lebar kertas struk',
  receiptFooter: 'Catatan bawah struk',
  receiptQrType: 'QR bawah struk',
  receiptQrUrl: 'Link QR',
  taxEnabled: 'Aktifkan pajak',
  taxPercent: 'Persen pajak',
  serviceEnabled: 'Aktifkan biaya layanan',
  servicePercent: 'Persen biaya layanan',
  lowStockAlert: 'Peringatan stok/menu habis',
  newOrderSound: 'Bunyi pesanan baru',
  autoFinishOfflineSale: 'Kasir offline langsung selesai setelah dibayar',
}

function isBooleanField(field) {
  return typeof defaultSettings[field] === 'boolean'
}

function isNumberField(field) {
  return typeof defaultSettings[field] === 'number'
}

function isTextareaField(field) {
  return ['address', 'receiptAddress', 'receiptFooter'].includes(field)
}

const selectOptions = {
  receiptFontFamily: [
    { value: 'monospace', label: 'Monospace' },
    { value: 'Arial, sans-serif', label: 'Arial' },
    { value: 'Inter, sans-serif', label: 'Inter' },
    { value: 'Georgia, serif', label: 'Georgia' },
  ],
  receiptQrType: [
    { value: 'history', label: 'History pesanan pelanggan' },
    { value: 'feedback', label: 'Feedback pelanggan' },
    { value: 'none', label: 'Tidak tampilkan QR' },
  ],
}

export default function Settings() {
  const [settings, setSettings] = useState(readSettings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!saved) return undefined
    const timeout = setTimeout(() => setSaved(false), 1800)
    return () => clearTimeout(timeout)
  }, [saved])

  function updateField(field, value) {
    setSettings((current) => ({ ...current, [field]: value }))
  }

  function handleLogoUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => updateField('receiptLogoUrl', String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  function handleSubmit(event) {
    event.preventDefault()
    localStorage.setItem(storageKey, JSON.stringify(settings))
    setSaved(true)
  }

  return (
    <section className="min-h-screen px-3 py-4 sm:px-4 md:px-8 md:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-2xl font-black tracking-tight">Setting</h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Atur profil usaha, pembayaran, struk, pajak, notifikasi, dan perilaku kasir.
          </p>
        </div>
        {saved ? <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">Setting tersimpan.</p> : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 xl:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <section key={section.title} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-emerald-50 text-[#176b4d]">
                  <Icon size={20} />
                </div>
                <h2 className="text-lg font-black">{section.title}</h2>
              </div>

              <div className="mt-4 grid gap-3">
                {section.fields.map((field) => {
                  if (isBooleanField(field)) {
                    return (
                      <label key={field} className="flex items-center justify-between gap-4 rounded-md border border-slate-200 px-3 py-3 text-sm font-bold">
                        <span>{labels[field]}</span>
                        <input
                          type="checkbox"
                          checked={settings[field]}
                          onChange={(event) => updateField(field, event.target.checked)}
                          className="h-5 w-5 accent-[#176b4d]"
                        />
                      </label>
                    )
                  }

                  if (field === 'receiptLogoUrl') {
                    return (
                      <div key={field} className="grid gap-2">
                        <span className="text-sm font-bold text-slate-700">{labels[field]}</span>
                        <div className="grid gap-3 rounded-md border border-slate-200 p-3">
                          {settings.receiptLogoUrl ? (
                            <img src={settings.receiptLogoUrl} alt="Logo struk" className="h-16 w-16 rounded-md object-contain ring-1 ring-slate-200" />
                          ) : (
                            <div className="grid h-16 w-16 place-items-center rounded-md bg-slate-100 text-xs font-bold text-slate-500">Logo</div>
                          )}
                          <input type="file" accept="image/*" onChange={handleLogoUpload} className="text-sm" />
                          {settings.receiptLogoUrl ? (
                            <button
                              type="button"
                              onClick={() => updateField('receiptLogoUrl', '')}
                              className="w-fit rounded-md border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700"
                            >
                              Hapus logo
                            </button>
                          ) : null}
                        </div>
                      </div>
                    )
                  }

                  if (selectOptions[field]) {
                    return (
                      <label key={field} className="grid gap-2">
                        <span className="text-sm font-bold text-slate-700">{labels[field]}</span>
                        <select
                          value={settings[field]}
                          onChange={(event) => updateField(field, event.target.value)}
                          className="rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                        >
                          {selectOptions[field].map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    )
                  }

                  return (
                    <label key={field} className="grid gap-2">
                      <span className="text-sm font-bold text-slate-700">{labels[field]}</span>
                      {isTextareaField(field) ? (
                        <textarea
                          value={settings[field]}
                          onChange={(event) => updateField(field, event.target.value)}
                          className="min-h-20 rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                        />
                      ) : (
                        <input
                          value={settings[field]}
                          onChange={(event) => updateField(field, isNumberField(field) ? Number(event.target.value) : event.target.value)}
                          type={isNumberField(field) ? 'number' : 'text'}
                          min={isNumberField(field) ? '0' : undefined}
                          className="rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                        />
                      )}
                    </label>
                  )
                })}
              </div>

              {section.title === 'Struk' ? (
                <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                  <p className="mb-3 text-sm font-black text-slate-700">Preview struk</p>
                  <div
                    className="mx-auto rounded-md bg-white p-4 text-center text-slate-900 shadow-sm"
                    style={{
                      maxWidth: `${Math.max(Number(settings.receiptWidth), 48) * 4}px`,
                      fontFamily: settings.receiptFontFamily,
                      fontSize: `${settings.receiptFontSize}px`,
                      lineHeight: settings.receiptLineHeight,
                    }}
                  >
                    {settings.receiptLogoUrl ? <img src={settings.receiptLogoUrl} alt="Logo usaha" className="mx-auto mb-2 h-12 w-12 object-contain" /> : null}
                    <p className="font-bold">{settings.businessName}</p>
                    <p>{settings.receiptAddress}</p>
                    <div className="my-2 border-t border-dashed border-slate-300" />
                    <div className="grid gap-1 text-left" style={{ rowGap: `${settings.receiptItemSpacing}px` }}>
                      <div className="flex justify-between gap-3">
                        <span>Pentol Kasar x1</span>
                        <span>10.000</span>
                      </div>
                      <div className="flex justify-between gap-3 font-bold">
                        <span>Total</span>
                        <span>10.000</span>
                      </div>
                    </div>
                    <div className="my-2 border-t border-dashed border-slate-300" />
                    <p>{settings.receiptFooter}</p>
                    {settings.receiptQrType !== 'none' ? (
                      <div className="mx-auto mt-3 grid h-16 w-16 place-items-center rounded-md border border-slate-300 text-[10px] font-bold">
                        QR {settings.receiptQrType === 'history' ? 'History' : 'Feedback'}
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </section>
          )
        })}

        <div className="xl:col-span-2">
          <button
            type="submit"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#176b4d] px-5 py-3 text-sm font-black text-white sm:w-auto"
          >
            <Save size={18} />
            Simpan Setting
          </button>
        </div>
      </form>
    </section>
  )
}
