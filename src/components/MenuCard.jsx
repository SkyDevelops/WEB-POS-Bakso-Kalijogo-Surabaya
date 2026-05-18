import { Plus } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency.js'

export default function MenuCard({ menu, onAdd }) {
  return (
    <article className="flex min-h-full rounded-lg border border-[#d8c8aa] bg-[#fffaf0] p-3 shadow-sm sm:p-4">
      <div className="flex w-full flex-col">
        <div className="grid aspect-[5/3] place-items-center rounded-md bg-[#eadfca] px-3 text-center">
          <span className="text-base font-black text-[#2f6b4f] sm:text-lg">{menu.name}</span>
        </div>
        <div className="mt-3 flex flex-1 items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-black leading-snug text-[#2f291f]">{menu.name}</h3>
            <p className="mt-1 text-sm font-bold text-[#8f6b2f]">{menu.category}</p>
          </div>
          <p className="shrink-0 font-black text-[#2f6b4f]">{formatCurrency(menu.price)}</p>
        </div>
        <p className="mt-2 flex-1 text-sm leading-6 text-[#6d6252]">{menu.description}</p>
        <button
          type="button"
          onClick={() => onAdd?.(menu)}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#2f6b4f] px-4 py-2.5 text-sm font-bold text-[#fffaf0]"
        >
          <Plus size={18} />
          Tambah
        </button>
      </div>
    </article>
  )
}
