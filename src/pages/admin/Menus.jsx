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
  const [showForm, setShowForm] = useState(false)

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
    setShowForm(false)
  }

  function startEdit(menu) {
    if (menu.isFallback) {
      setError('Menu awal belum tersimpan di database. Buat menu baru terlebih dahulu.')
      return
    }
    setEditingId(menu.id)
    setForm(toForm(menu))
    setError('')
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
      setError('Menu awal belum tersimpan di database, belum bisa dihapus.')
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
      setError('Menu awal belum tersimpan di database.')
      return
    }
    try {
      await updateMenu(menu.id, { ...menu, isAvailable: !menu.isAvailable })
    } catch (err) {
      setError(err.message || 'Status menu gagal diubah.')
    }
  }

  return (
    <section className="min-h-screen px-3 py-3 sm:px-5 md:px-8 md:py-6">
      {/* Form Drawer (mobile) */}
      {showForm && (
        <div className="fixed inset-0 z-40 xl:hidden" onClick={resetForm}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="absolute inset-x-0 bottom-0 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
            <MenuForm
              form={form}
              editingId={editingId}
              isSaving={isSaving}
              error={error}
              categories={categories}
              updateField={updateField}
              onReset={resetForm}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#176b4d]">POS Admin</p>
          <h1 className="text-xl font-black tracking-tight sm:text-2xl">Kelola Menu</h1>
          <p className="mt-0.5 text-xs leading-5 text-slate-500">Tambah, ubah, hapus, dan atur ketersediaan menu.</p>
        </div>
        <button
          onClick={() => { setForm(emptyForm); setEditingId(''); setError(''); setShowForm(true) }}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#176b4d] px-3 py-2 text-xs font-bold text-white sm:px-4 sm:text-sm xl:hidden"
        >
          <Plus size={14} />
          Tambah
        </button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        {/* Form (desktop) */}
        <div className="hidden xl:block">
          <MenuForm
            form={form}
            editingId={editingId}
            isSaving={isSaving}
            error={error}
            categories={categories}
            updateField={updateField}
            onReset={resetForm}
            onSubmit={handleSubmit}
          />
        </div>

        {/* Menu List */}
        <div className="grid content-start gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
          {menus.map((menu) => (
            <article key={menu.id} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#176b4d]">{menu.category}</p>
                  <h2 className="mt-0.5 text-base font-black leading-tight sm:text-lg">{menu.name}</h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-4 text-slate-500">{menu.description}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold sm:text-xs ${menu.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {menu.isAvailable ? 'Tersedia' : 'Habis'}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <strong className="text-sm">{formatCurrency(menu.price)}</strong>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleAvailability(menu)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700"
                  >
                    {menu.isAvailable ? 'Habis' : 'Ada'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(menu)}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-[#176b4d] text-white"
                    aria-label={`Edit ${menu.name}`}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(menu)}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-rose-600 text-white"
                    aria-label={`Hapus ${menu.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              {menu.isFallback ? (
                <p className="mt-2 text-[10px] font-semibold text-amber-700">Data awal fallback, belum tersimpan di Firestore.</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function MenuForm({ form, editingId, isSaving, error, categories, updateField, onReset, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:sticky xl:top-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-black sm:text-lg">{editingId ? 'Edit Menu' : 'Menu Baru'}</h2>
        {editingId ? (
          <button type="button" onClick={onReset} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600">
            <X size={15} />
          </button>
        ) : null}
      </div>

      <div className="mt-3 grid gap-2.5">
        <label className="grid gap-1.5">
          <span className="text-xs font-bold text-slate-700">Nama menu</span>
          <input
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
            placeholder="Contoh: Pentol Kasar"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-xs font-bold text-slate-700">Kategori</span>
          <input
            value={form.category}
            onChange={(e) => updateField('category', e.target.value)}
            list="menu-categories"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
            placeholder="Contoh: Bakso"
          />
          <datalist id="menu-categories">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </label>

        <label className="grid gap-1.5">
          <span className="text-xs font-bold text-slate-700">Harga</span>
          <input
            value={form.price}
            onChange={(e) => updateField('price', e.target.value)}
            type="number"
            min="0"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
            placeholder="10000"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-xs font-bold text-slate-700">Deskripsi</span>
          <textarea
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            className="min-h-20 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176b4d]"
            placeholder="Deskripsi singkat menu"
          />
        </label>

        <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-bold">
          <span>Menu tersedia</span>
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => updateField('isAvailable', e.target.checked)}
            className="h-4 w-4 accent-[#176b4d]"
          />
        </label>
      </div>

      {error ? <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{error}</p> : null}

      <button
        type="submit"
        disabled={isSaving}
        className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#176b4d] px-4 py-2 text-sm font-black text-white disabled:opacity-60"
      >
        {editingId ? <Save size={15} /> : <Plus size={15} />}
        {isSaving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Menu'}
      </button>
    </form>
  )
}
