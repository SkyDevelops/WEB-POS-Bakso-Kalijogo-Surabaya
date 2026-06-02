import locationImageUrl from '../images/foto-resto.jpg'

export const restaurantProfile = {
  name: 'Bakso Kalijogo',
  tagline: 'Bakso hangat, menu digital, pesan lebih cepat.',
  shortDescription:
    'Bakso lokal di Surabaya dengan pilihan pentol, siomay, tahu bakso, gorengan, dan minuman sederhana untuk pelanggan sekitar, santri, keluarga, dan pesanan online.',
  description:
    'Bakso Kalijogo berdiri pada 12 Oktober 2022 sebagai usaha makanan dan minuman yang melayani warga sekitar serta santri Pondok Pesantren. Website ini dibuat agar pelanggan bisa melihat menu, memilih pesanan, dan melakukan checkout dengan lebih mudah.',
  address: 'Jl. Simo Kalangan, Kel. Simomulyo, Kec. Sukomanunggal, Surabaya, Jawa Timur 60281',
  googleMapsUrl: 'https://maps.google.com/?q=Bakso%20Kalijogo%20Surabaya',
  locationImageUrl,
  openHours: '09.00 - 20.00 WIB',
  establishedAt: '12 Oktober 2022',
  employeeCount: '4 orang',
  targetCustomer: 'Warga sekitar, santri, keluarga, remaja, dan pelanggan online.',
  phone: '6281234567890',
  whatsappUrl: 'https://wa.me/6281234567890',
  instagramUrl: 'https://instagram.com/baksokalijogo',
  tiktokUrl: 'https://www.tiktok.com/@baksokalijogo',
  payment: {
    method: 'QRIS',
    qrImageUrl: '',
    qrPaymentUrl: '',
    instruction: 'Setelah pesanan dibuat, simpan kode pesanan lalu lakukan konfirmasi pembayaran ke WhatsApp resto.',
  },
}

export const menuItems = [
  {
    id: 'pentol-kasar',
    name: 'Pentol Kasar',
    category: 'Bakso',
    price: 10000,
    description: 'Pentol bakso bertekstur dengan kuah hangat khas Bakso Kalijogo.',
  },
  {
    id: 'pentol-halus',
    name: 'Pentol Halus',
    category: 'Bakso',
    price: 10000,
    description: 'Pentol bakso lembut untuk pelanggan yang suka rasa klasik.',
  },
  {
    id: 'siomay',
    name: 'Siomay',
    category: 'Pelengkap',
    price: 8000,
    description: 'Siomay gurih sebagai pelengkap semangkuk bakso.',
  },
  {
    id: 'tahu-bakso',
    name: 'Tahu Bakso',
    category: 'Pelengkap',
    price: 8000,
    description: 'Tahu isi bakso yang cocok ditambah ke menu utama.',
  },
  {
    id: 'gorengan',
    name: 'Gorengan',
    category: 'Pelengkap',
    price: 5000,
    description: 'Gorengan renyah untuk teman makan bakso.',
  },
  {
    id: 'es-teh',
    name: 'Es Teh',
    category: 'Minuman',
    price: 4000,
    description: 'Es teh segar untuk menemani menu bakso.',
  },
  {
    id: 'teh-hangat',
    name: 'Teh Hangat',
    category: 'Minuman',
    price: 4000,
    description: 'Teh hangat sederhana untuk pelanggan yang ingin minuman ringan.',
  },
  {
    id: 'air-mineral',
    name: 'Air Mineral',
    category: 'Minuman',
    price: 3000,
    description: 'Air mineral botol.',
  },
]
