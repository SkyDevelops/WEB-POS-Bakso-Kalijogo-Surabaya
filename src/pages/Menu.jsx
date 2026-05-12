import MenuCard from '../components/MenuCard.jsx'

const sampleMenus = [
  { id: '1', name: 'Pentol Kasar', category: 'Makanan', priceLabel: 'Rp 10.000' },
  { id: '2', name: 'Pentol Halus', category: 'Makanan', priceLabel: 'Rp 10.000' },
  { id: '3', name: 'Siomay', category: 'Makanan', priceLabel: 'Rp 8.000' },
  { id: '4', name: 'Es Teh', category: 'Minuman', priceLabel: 'Rp 4.000' },
]

export default function Menu({ orderType = 'online' }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-[#b42318]">
            {orderType === 'dine_in' ? 'QR Menu Meja' : 'Pesanan Online'}
          </p>
          <h1 className="text-3xl font-bold">Menu Bakso Kalijogo</h1>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sampleMenus.map((menu) => (
          <MenuCard key={menu.id} menu={menu} />
        ))}
      </div>
    </section>
  )
}
