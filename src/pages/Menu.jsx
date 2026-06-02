import MenuCard from '../components/MenuCard.jsx'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { restaurantProfile } from '../data.js'
import { listenMenus } from '../services/menuService.js'
import { formatCurrency } from '../utils/formatCurrency.js'

export default function Menu({ orderType = 'online' }) {
  const navigate = useNavigate()
  const [menus, setMenus] = useState([])
  const [cart, setCart] = useState([])
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.price, 0)

  useEffect(() => listenMenus(setMenus), [])

  function addToCart(menu) {
    setCart((current) => {
      const existing = current.find((item) => item.id === menu.id)
      if (existing) {
        return current.map((item) => (item.id === menu.id ? { ...item, qty: item.qty + 1 } : item))
      }
      return [...current, { ...menu, qty: 1 }]
    })
  }

  function goToCheckout() {
    const checkoutCart = cart.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      qty: item.qty,
      subtotal: item.price * item.qty,
    }))

    localStorage.setItem('baksoKalijogoCart', JSON.stringify(checkoutCart))
    navigate('/checkout')
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-5 md:py-12 lg:px-6">
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-[#8f6b2f]">
            {orderType === 'dine_in' ? 'QR Menu Meja' : 'Pesanan Online'}
          </p>
          <h1 className="mt-2 text-3xl font-black leading-tight text-[#2f291f] sm:text-4xl">
            Menu {restaurantProfile.name}
          </h1>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {menus.filter((menu) => menu.isAvailable !== false).map((menu) => (
          <MenuCard key={menu.id} menu={menu} onAdd={addToCart} />
        ))}
      </div>

      <div className="sticky bottom-20 mt-6 rounded-lg border border-[#d8c8aa] bg-[#fffaf0] p-4 shadow-xl md:bottom-4 md:mt-8">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#eadfca] text-[#2f6b4f]">
              <ShoppingCart size={22} />
            </div>
            <div>
              <p className="font-black text-[#2f291f]">Keranjang: {totalItems} item</p>
              <p className="text-sm text-[#6d6252]">Total {formatCurrency(totalPrice)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={goToCheckout}
            disabled={!cart.length}
            className="min-h-11 rounded-md bg-[#2f6b4f] px-5 py-2.5 text-sm font-bold text-[#fffaf0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Lanjut Checkout
          </button>
        </div>
      </div>
    </section>
  )
}
