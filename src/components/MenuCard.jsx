export default function MenuCard({ menu, onAdd }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="aspect-[4/3] rounded-md bg-slate-100" />
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{menu.name}</h3>
          <p className="text-sm text-slate-500">{menu.category}</p>
        </div>
        <p className="font-semibold text-[#b42318]">{menu.priceLabel}</p>
      </div>
      <button
        type="button"
        onClick={() => onAdd?.(menu)}
        className="mt-4 w-full rounded-md bg-[#176b4d] px-4 py-2 text-sm font-semibold text-white"
      >
        Tambah
      </button>
    </article>
  )
}
