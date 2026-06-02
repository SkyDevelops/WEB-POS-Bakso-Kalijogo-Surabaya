@extends('layouts.app')
@section('title', 'Laporan Keuangan')
@section('page-title', 'Laporan Keuangan')

@section('content')
<!-- Filter Bulan -->
<div class="flex flex-wrap items-center gap-3 mb-6">
    <form method="GET" action="{{ route('reports.index') }}" class="flex items-center gap-2">
        <label class="text-sm text-gray-600">Bulan:</label>
        <input type="month" name="month" value="{{ $month }}" class="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-400">
        <button type="submit" class="bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-orange-600">Tampilkan</button>
    </form>
    <button onclick="document.getElementById('addExpenseModal').classList.remove('hidden')"
            class="ml-auto bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-600 flex items-center gap-2">
        <i class="fa-solid fa-minus-circle"></i> Catat Pengeluaran
    </button>
</div>

<!-- Summary Cards -->
<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
    <div class="bg-green-50 border border-green-200 rounded-2xl p-5">
        <div class="flex items-center gap-2 mb-2">
            <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-arrow-trend-up text-green-600 text-sm"></i></div>
            <p class="text-sm text-green-700 font-medium">Total Pemasukan</p>
        </div>
        <p class="text-2xl font-bold text-green-800">Rp {{ number_format($totalIncome, 0, ',', '.') }}</p>
        <p class="text-xs text-green-600 mt-1">{{ now()->createFromFormat('Y-m', $month)->isoFormat('MMMM YYYY') }}</p>
    </div>
    <div class="bg-red-50 border border-red-200 rounded-2xl p-5">
        <div class="flex items-center gap-2 mb-2">
            <div class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-arrow-trend-down text-red-500 text-sm"></i></div>
            <p class="text-sm text-red-700 font-medium">Total Pengeluaran</p>
        </div>
        <p class="text-2xl font-bold text-red-700">Rp {{ number_format($totalExpense, 0, ',', '.') }}</p>
        <p class="text-xs text-red-500 mt-1">{{ now()->createFromFormat('Y-m', $month)->isoFormat('MMMM YYYY') }}</p>
    </div>
    <div class="{{ $profit >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200' }} border rounded-2xl p-5">
        <div class="flex items-center gap-2 mb-2">
            <div class="w-8 h-8 {{ $profit >= 0 ? 'bg-blue-100' : 'bg-gray-100' }} rounded-lg flex items-center justify-center">
                <i class="fa-solid fa-scale-balanced {{ $profit >= 0 ? 'text-blue-600' : 'text-gray-400' }} text-sm"></i>
            </div>
            <p class="text-sm {{ $profit >= 0 ? 'text-blue-700' : 'text-gray-600' }} font-medium">Laba Bersih</p>
        </div>
        <p class="text-2xl font-bold {{ $profit >= 0 ? 'text-blue-800' : 'text-red-700' }}">
            {{ $profit >= 0 ? '' : '-' }}Rp {{ number_format(abs($profit), 0, ',', '.') }}
        </p>
        <p class="text-xs {{ $profit >= 0 ? 'text-blue-500' : 'text-red-400' }} mt-1">
            {{ $profit >= 0 ? '✓ Untung' : '✗ Rugi' }} bulan ini
        </p>
    </div>
</div>

<!-- Chart -->
<div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
    <h3 class="font-semibold text-gray-900 mb-4">Grafik Pemasukan & Pengeluaran</h3>
    <canvas id="reportChart" height="100"></canvas>
</div>

<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
    <!-- Menu Terlaris -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 class="font-semibold text-gray-900 mb-4">🏆 Menu Terlaris</h3>
        @forelse($topMenus as $i => $item)
        <div class="flex items-center gap-3 py-2.5 {{ !$loop->last ? 'border-b border-gray-50' : '' }}">
            <span class="w-7 h-7 rounded-full {{ $i === 0 ? 'bg-yellow-100 text-yellow-700' : ($i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-50 text-orange-500') }} flex items-center justify-center text-sm font-bold">{{ $i+1 }}</span>
            <div class="flex-1">
                <p class="font-medium text-gray-900 text-sm">{{ $item->menu->name }}</p>
                <p class="text-xs text-gray-400">{{ $item->total_qty }} porsi • Rp {{ number_format($item->total_revenue, 0, ',', '.') }}</p>
            </div>
        </div>
        @empty
        <p class="text-center text-gray-400 text-sm py-4">Belum ada penjualan bulan ini</p>
        @endforelse
    </div>

    <!-- Rekap Pengeluaran -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 class="font-semibold text-gray-900 mb-4">📊 Rekap Pengeluaran per Kategori</h3>
        @forelse($expenseByCategory as $item)
        @php $labels = ['bahan_baku'=>'Bahan Baku','operasional'=>'Operasional','gaji'=>'Gaji','lainnya'=>'Lainnya']; @endphp
        <div class="flex items-center justify-between py-2.5 {{ !$loop->last ? 'border-b border-gray-50' : '' }}">
            <span class="text-sm text-gray-700">{{ $labels[$item->category] ?? $item->category }}</span>
            <span class="font-semibold text-gray-900 text-sm">Rp {{ number_format($item->total, 0, ',', '.') }}</span>
        </div>
        @empty
        <p class="text-center text-gray-400 text-sm py-4">Belum ada pengeluaran bulan ini</p>
        @endforelse

        @if($expenseByCategory->isNotEmpty())
        <div class="flex items-center justify-between pt-3 mt-1 border-t border-gray-200">
            <span class="text-sm font-semibold text-gray-800">Total</span>
            <span class="font-bold text-red-600">Rp {{ number_format($totalExpense, 0, ',', '.') }}</span>
        </div>
        @endif
    </div>
</div>

<!-- Metode Pembayaran -->
<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 class="font-semibold text-gray-900 mb-4">💳 Metode Pembayaran</h3>
        @forelse($paymentMethods as $pm)
        <div class="flex items-center justify-between py-2.5 {{ !$loop->last ? 'border-b border-gray-50' : '' }}">
            <div class="flex items-center gap-2">
                <span>{{ $pm->payment_method === 'cash' ? '💵' : ($pm->payment_method === 'transfer' ? '🏦' : '📱') }}</span>
                <span class="text-sm text-gray-700">{{ strtoupper($pm->payment_method) }}</span>
                <span class="text-xs text-gray-400">({{ $pm->count }}x)</span>
            </div>
            <span class="font-semibold text-gray-900 text-sm">Rp {{ number_format($pm->total, 0, ',', '.') }}</span>
        </div>
        @empty
        <p class="text-center text-gray-400 text-sm py-4">Belum ada transaksi</p>
        @endforelse
    </div>

    <!-- Daftar Pengeluaran -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 class="font-semibold text-gray-900 mb-4">📋 Riwayat Pengeluaran</h3>
        <div class="space-y-2 max-h-64 overflow-y-auto">
            @forelse($expenses as $expense)
            <div class="flex items-start justify-between gap-3 py-2 border-b border-gray-50 last:border-0">
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">{{ $expense->description }}</p>
                    <p class="text-xs text-gray-400">{{ $expense->category_label }} • {{ $expense->expense_date->format('d M') }}</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="text-sm font-semibold text-red-600">-Rp {{ number_format($expense->amount, 0, ',', '.') }}</span>
                    <form action="{{ route('reports.expenses.destroy', $expense) }}" method="POST" onsubmit="return confirm('Hapus data ini?')">
                        @csrf @method('DELETE')
                        <button class="text-gray-300 hover:text-red-400 p-1"><i class="fa-solid fa-trash text-xs"></i></button>
                    </form>
                </div>
            </div>
            @empty
            <p class="text-center text-gray-400 text-sm py-4">Belum ada pengeluaran dicatat</p>
            @endforelse
        </div>
    </div>
</div>

<!-- Riwayat Transaksi -->
<div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-100">
        <h3 class="font-semibold text-gray-900">📄 Riwayat Transaksi</h3>
    </div>
    <div class="overflow-x-auto">
        <table class="w-full text-sm">
            <thead class="bg-gray-50">
                <tr>
                    <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500">No. Order</th>
                    <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500">Meja</th>
                    <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500">Waktu</th>
                    <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500">Bayar</th>
                    <th class="text-right px-5 py-3 text-xs font-semibold text-gray-500">Total</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-gray-50">
                @forelse($transactions as $t)
                <tr class="hover:bg-gray-50">
                    <td class="px-5 py-3 font-mono text-xs text-gray-600">{{ $t->order_number }}</td>
                    <td class="px-5 py-3 text-gray-700">{{ $t->table?->name ?? 'Takeaway' }}</td>
                    <td class="px-5 py-3 text-gray-500">{{ $t->paid_at?->format('d M, H:i') }}</td>
                    <td class="px-5 py-3">
                        <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{{ strtoupper($t->payment_method) }}</span>
                    </td>
                    <td class="px-5 py-3 text-right font-semibold text-gray-900">Rp {{ number_format($t->total, 0, ',', '.') }}</td>
                </tr>
                @empty
                <tr><td colspan="5" class="px-5 py-8 text-center text-gray-400">Belum ada transaksi bulan ini</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
    @if($transactions->hasPages())
    <div class="px-6 py-4 border-t border-gray-100">{{ $transactions->appends(['month' => $month])->links() }}</div>
    @endif
</div>

<!-- Modal Tambah Pengeluaran -->
<div id="addExpenseModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 class="font-bold text-gray-900 text-lg mb-4">Catat Pengeluaran</h3>
        <form action="{{ route('reports.expenses.store') }}" method="POST" enctype="multipart/form-data" class="space-y-4">
            @csrf
            <div>
                <label class="block text-sm text-gray-600 mb-1">Keterangan</label>
                <input type="text" name="description" required placeholder="Beli bahan baku, dll"
                       class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Kategori</label>
                    <select name="category" required class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-400">
                        <option value="bahan_baku">Bahan Baku</option>
                        <option value="operasional">Operasional</option>
                        <option value="gaji">Gaji Karyawan</option>
                        <option value="lainnya">Lainnya</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Jumlah (Rp)</label>
                    <input type="number" name="amount" required min="0" placeholder="50000"
                           class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
                </div>
            </div>
            <div>
                <label class="block text-sm text-gray-600 mb-1">Tanggal</label>
                <input type="date" name="expense_date" value="{{ today()->format('Y-m-d') }}" required
                       class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
            </div>
            <div>
                <label class="block text-sm text-gray-600 mb-1">Catatan (opsional)</label>
                <textarea name="notes" rows="2" class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400 resize-none"></textarea>
            </div>
            <div class="flex gap-3 pt-2">
                <button type="button" onclick="document.getElementById('addExpenseModal').classList.add('hidden')"
                        class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600">Batal</button>
                <button type="submit" class="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600">Simpan</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
fetch('{{ route("reports.chart-data", ["month" => $month]) }}')
    .then(r => r.json())
    .then(data => {
        new Chart(document.getElementById('reportChart').getContext('2d'), {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: 'Pemasukan',
                        data: data.incomeData,
                        borderColor: '#22c55e',
                        backgroundColor: 'rgba(34,197,94,0.1)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
                    },
                    {
                        label: 'Pengeluaran',
                        data: data.expenseData,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239,68,68,0.1)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
                    }
                ]
            },
            options: {
                responsive: true,
                interaction: { mode: 'index', intersect: false },
                plugins: { legend: { position: 'top' } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.04)' },
                        ticks: { callback: v => 'Rp ' + (v/1000).toFixed(0) + 'k' }
                    },
                    x: { grid: { display: false } }
                }
            }
        });
    });
</script>
@endpush
