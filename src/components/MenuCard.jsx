import { Plus } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency.js'

export default function MenuCard({ menu, onAdd, variant = 'list' }) {
  if (variant === 'compact') {
    return (
      <article className="flex w-36 shrink-0 flex-col overflow-hidden rounded-xl border border-[#d8c8aa] bg-[#fffaf0] shadow-sm">
        {/* Placeholder gambar kotak atas */}
        <div className="grid aspect-square w-full place-items-center bg-[#eadfca] p-2 text-center">
          <span className="text-xs font-black text-[#2f6b4f]">{menu.name}</span>
        </div>
        <div className="flex flex-1 flex-col p-2.5">
          <h3 className="line-clamp-2 text-sm font-black leading-tight text-[#2f291f]">{menu.name}</h3>
          <div className="mt-auto pt-2 flex items-end justify-between gap-1">
            <p className="font-black text-[#2f6b4f] text-sm">{formatCurrency(menu.price)}</p>
            <button
              type="button"
              onClick={() => onAdd?.(menu)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2f6b4f] text-[#fffaf0] active:scale-95"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </article>
    )
  }

  // default variant: 'list' (Horizontal)
  return (
    <article className="flex gap-3 overflow-hidden rounded-xl border border-[#d8c8aa] bg-[#fffaf0] p-3 shadow-sm">
      {/* Placeholder gambar kotak kiri */}
      <div className="grid h-24 w-24 shrink-0 place-items-center rounded-lg bg-[#eadfca] p-2 text-center">
        <span className="text-xs font-black text-[#2f6b4f]">{menu.name}</span>
      </div>
      <div className="flex flex-1 flex-col">
        <h3 className="text-base font-black leading-tight text-[#2f291f]">{menu.name}</h3>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#6d6252]">{menu.description}</p>
        <div className="mt-auto pt-2 flex items-end justify-between gap-2">
          <p className="font-black text-[#2f6b4f]">{formatCurrency(menu.price)}</p>
          <button
            type="button"
            onClick={() => onAdd?.(menu)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2f6b4f] text-[#fffaf0] active:scale-95"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </article>
  )
}
