import { useEffect, useMemo, useState } from 'react'
import { Edit3, Plus, Save, Trash2, X } from 'lucide-react'
import { createMenu, deleteMenu, listenMenus, updateMenu } from '../../services/menuService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

const emptyForm = {
  name: '',
  category: 'Bakso',
  price: '',
  description: '',
  isAvailable: true,
}

function toForm(menu) {
  return {
    name: menu.name,
    category: menu.category,
    price: String(menu.price),
    description: menu.description,
    isAvailable: menu.isAvailable !== false,
  }
}

export default function Menus() {
  const [menus, setMenus] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => listenMenus(setMenus), [])

  const categories = useMemo(() => {
    return Array.from(new Set(['Bakso', 'Pelengkap', 'Minuman', ...menus.map((menu) => menu.category)]))
  }, [menus])

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId('')
    setError('')
  }

  function startEdit(menu) {
    if (menu.isFallback) {
      setError('Menu awal belum tersimpan di database. Buat menu baru terlebih dahulu untuk bisa diedit permanen.')
      return
    }

    setEditingId(menu.id)
    setForm(toForm(menu))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.name.trim() || !form.category.trim() || Number(form.price) <= 0) {
      setError('Nama, kategori, dan harga menu wajib diisi.')
      return
    }

    setIsSaving(true)
    try {
      if (editingId) {
        await updateMenu(editingId, form)
      } else {
        await createMenu(form)
      }
      resetForm()
    } catch (err) {
      setError(err.message || 'Menu gagal disimpan.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(menu) {
    if (menu.isFallback) {
      setError('Menu awal belum tersimpan di database, jadi belum bisa dihapus dari admin.')
      return
    }

    if (!confirm(`Hapus menu "${menu.name}"?`)) return

    setError('')
    try {
      await deleteMenu(menu.id)
      if (editingId === menu.id) resetForm()
    } catch (err) {
      setError(err.message || 'Menu gagal dihapus.')
    }
  }

  async function toggleAvailability(menu) {
    if (menu.isFallback) {
      setError('Menu awal belum tersimpan di database. Buat atau simpan menu di database untuk mengubah stok.')
      return
    }

    try {
      await updateMenu(menu.id, { ...menu, isAvailable: !menu.isAvailable })
    } catch (err) {
      setError(err.message || 'Status menu gagal diubah.')
    }
  }

  return (
    <section className="min-h-screen px-3 py-4 sm:px-4 md:px-8 md:py-6">
      <div>
        <p className="text-sm font-semibold text-[#176b4d]">POS Admin</p>
        <h1 className="text-2xl font-black tracking-tight">Kelola Menu</h1>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Tambah, ubah, hapus, dan atur ketersediaan menu untuk customer dan kasir.
        </p>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[380px_1fr]">
        <form onSubmit={handleSubmit} className="h-fit rounded-lg border border-slate-200 bg-white p-4 shadow-sm xl:sticky xl:top-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-black">{editingId ? 'Edit Menu' : 'Menu Baru'}</h2>
            {editingId ? (
              <button type="button" onClick={resetForm} className="grid h-9 w-9 place-items-center rounded-md border border-slate-200 text-slate-600">
                <X size={17} />
              </button>
            ) : null}
          </div>

          <div className="mt-4 grid gap-3">
            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-700">Nama menu</span>
              <input
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                placeholder="Contoh: Pentol Kasar"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-700">Kategori</span>
              <input
                value={form.category}
                onChange={(event) => updateField('category', event.target.value)}
                list="menu-categories"
                className="rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                placeholder="Contoh: Bakso"
              />
              <datalist id="menu-categories">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-700">Harga</span>
              <input
                value={form.price}
                onChange={(event) => updateField('price', event.target.value)}
                type="number"
                min="0"
                className="rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                placeholder="10000"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-700">Deskripsi</span>
              <textarea
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                className="min-h-24 rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176b4d]"
                placeholder="Deskripsi singkat menu"
              />
            </label>

            <label className="flex items-center justify-between gap-3 rounded-md border border-slate-200 px-3 py-2.5 text-sm font-bold">
              <span>Menu tersedia</span>
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(event) => updateField('isAvailable', event.target.checked)}
                className="h-5 w-5 accent-[#176b4d]"
              />
            </label>
          </div>

          {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={isSaving}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#176b4d] px-4 py-2.5 text-sm font-black text-white disabled:opacity-60"
          >
            {editingId ? <Save size={17} /> : <Plus size={17} />}
            {isSaving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Menu'}
          </button>
        </form>

        <div className="grid content-start gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {menus.map((menu) => (
            <article key={menu.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#176b4d]">{menu.category}</p>
                  <h2 className="mt-1 text-xl font-black">{menu.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{menu.description}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${menu.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {menu.isAvailable ? 'Tersedia' : 'Habis'}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <strong>{formatCurrency(menu.price)}</strong>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleAvailability(menu)}
                    className="rounded-md border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700"
                  >
                    {menu.isAvailable ? 'Habis' : 'Ada'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(menu)}
                    className="grid h-10 w-10 place-items-center rounded-md bg-[#176b4d] text-white"
                    aria-label={`Edit ${menu.name}`}
                  >
                    <Edit3 size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(menu)}
                    className="grid h-10 w-10 place-items-center rounded-md bg-rose-600 text-white"
                    aria-label={`Hapus ${menu.name}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
              {menu.isFallback ? <p className="mt-3 text-xs font-semibold text-amber-700">Data awal fallback, belum tersimpan di Firestore.</p> : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
