# 🍲 BaksoPOS — Panduan Instalasi Lengkap

## Fitur Utama
- ✅ **Pesan Online via QR Code** — pelanggan scan barcode di meja, langsung pilih menu
- ✅ **Realtime Dapur** — pesanan masuk langsung muncul di layar dapur (Pusher)
- ✅ **Update Status Live** — Pending → Dimasak → Siap → Disajikan
- ✅ **Kasir Digital** — proses pembayaran (Cash / Transfer / QRIS), kembalian otomatis
- ✅ **Laporan Keuangan** — rekap pemasukan & pengeluaran per bulan, grafik, laba bersih
- ✅ **Manajemen Menu** — tambah/edit menu, upload foto, toggle ketersediaan
- ✅ **Manajemen Meja** — generate QR code, cetak, ganti QR

---

## Persyaratan Sistem

| Komponen    | Minimum         |
|-------------|-----------------|
| PHP         | 8.2+            |
| MySQL       | 8.0+            |
| Composer    | 2.x             |
| Node.js     | 18+ (opsional)  |
| Akun Pusher | Gratis (pusher.com) |

---

## Langkah Instalasi

### 1. Download & Install Dependencies

```bash
cd bakso-pos
composer install
cp .env.example .env
php artisan key:generate
```

### 2. Buat Database MySQL

```sql
CREATE DATABASE bakso_pos 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;
```

### 3. Konfigurasi File `.env`

```env
# Database
DB_HOST=127.0.0.1
DB_DATABASE=bakso_pos
DB_USERNAME=root
DB_PASSWORD=your_password

# URL Aplikasi (WAJIB diisi untuk QR Code benar)
APP_URL=http://localhost:8000

# Pusher Realtime — daftar gratis di pusher.com
PUSHER_APP_ID=xxxxxxx
PUSHER_APP_KEY=xxxxxxxxxxxxxxxxxxxx
PUSHER_APP_SECRET=xxxxxxxxxxxxxxxxxxxx
PUSHER_APP_CLUSTER=ap1
```

### 4. Migrasi Database & Isi Data Awal

```bash
# Buat semua tabel + data awal (menu, meja, user)
php artisan migrate --seed

# Atau hanya migrasi tanpa seed
php artisan migrate
```

### 5. Storage Link (untuk upload gambar menu)

```bash
php artisan storage:link
```

### 6. Jalankan Aplikasi

```bash
php artisan serve
```

Buka: **http://localhost:8000**

---

## Akun Default (dari Seeder)

| Role  | Email                  | Password   | Akses |
|-------|------------------------|------------|-------|
| Admin | admin@baksopos.com     | password   | Full akses semua fitur |
| Kasir | kasir@baksopos.com     | password   | Kasir, pesanan, laporan |
| Dapur | dapur@baksopos.com     | password   | Update status pesanan |

---

## Panduan Penggunaan Fitur

### 🔲 Setup QR Code Meja
1. Login → **Meja & QR Code**
2. Klik **Cetak QR** pada meja yang diinginkan
3. Halaman QR terbuka, klik **Cetak** (Ctrl+P)
4. Tempel di meja

### 📱 Alur Pelanggan
1. Scan QR Code di meja dengan HP
2. Halaman menu digital terbuka (tanpa perlu login)
3. Pilih menu, atur jumlah, tambah catatan opsional
4. Isi nama (opsional) → **Kirim Pesanan**
5. Tunggu notifikasi status (Realtime via Pusher)

### 🍳 Alur Dapur
1. Login sebagai dapur@baksopos.com
2. Buka **Pesanan** — update otomatis tanpa refresh
3. Klik **Update** pada pesanan → pilih status baru:
   - **Konfirmasi** → pesanan diterima
   - **Sedang Dimasak** → mulai memasak
   - **Siap Disajikan** → notifikasi ke pelanggan
4. Atau masuk ke **Detail** untuk update per item

### 💰 Alur Kasir
1. Buka **Kasir** — lihat grid semua meja
2. Meja merah = ada pesanan, klik untuk buka detail
3. Pilih metode bayar: **Tunai / Transfer / QRIS**
4. Input nominal bayar → kembalian otomatis dihitung
5. Klik **Konfirmasi Pembayaran** → meja kembali hijau

### 📊 Laporan Keuangan
1. Buka **Laporan Keuangan**
2. Pilih bulan dengan filter di atas
3. Lihat: Total Pemasukan, Pengeluaran, Laba Bersih
4. Klik **Catat Pengeluaran** untuk input biaya operasional
5. Grafik menampilkan pemasukan vs pengeluaran harian

---

## Struktur Database

```
users          → Admin, Kasir, Dapur (role-based)
tables         → Data meja (nama, QR code unik, status, kapasitas)
categories     → Kategori menu (Bakso, Minuman, Tambahan, Snack)
menus          → Item menu (nama, harga, stok, gambar, ketersediaan)
orders         → Pesanan (meja, tipe, status, total, pembayaran)
order_items    → Item dalam pesanan (menu, qty, harga, status)
expenses       → Pengeluaran (deskripsi, kategori, jumlah, tanggal)
sessions       → Session Laravel
cache          → Cache Laravel
jobs           → Queue Laravel
```

---

## Troubleshooting

**QR Code tidak terbuka?**
```env
# Pastikan APP_URL sesuai dengan IP/domain server
APP_URL=http://192.168.1.100:8000  # contoh di jaringan lokal
```

**Realtime tidak berfungsi?**
- Periksa konfigurasi Pusher di `.env`
- Buka Console browser (F12) → cek error Pusher
- Pastikan `BROADCAST_CONNECTION=pusher`

**Gambar menu tidak muncul?**
```bash
php artisan storage:link
```

**Error 500 setelah deploy?**
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
chmod -R 775 storage bootstrap/cache
```

**Reset data & mulai ulang:**
```bash
php artisan migrate:fresh --seed
```
