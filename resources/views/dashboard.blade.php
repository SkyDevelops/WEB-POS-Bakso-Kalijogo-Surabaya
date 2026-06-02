@extends('layouts.app')
@section('title', 'Dashboard')
@section('page-title', 'Dashboard')

@section('content')
<!-- Stat Cards -->
<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div class="flex items-center justify-between mb-3">
            <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <i class="fa-solid fa-money-bill-wave text-green-600"></i>
            </div>
            <span class="text-xs text-gray-400">Hari ini</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">Rp {{ number_format($todayIncome, 0, ',', '.') }}</p>
        <p class="text-sm text-gray-500 mt-1">Total Pemasukan</p>
    </div>
    <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div class="flex items-center justify-between mb-3">
            <div class="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <i class="fa-solid fa-receipt text-blue-600"></i>
            </div>
            <span class="text-xs text-gray-400">Hari ini</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ $todayOrders }}</p>
        <p class="text-sm text-gray-500 mt-1">Total Transaksi</p>
    </div>
    <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div class="flex items-center justify-between mb-3">
            <div class="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                <i class="fa-solid fa-fire text-orange-600"></i>
            </div>
            <span class="text-xs {{ $activeOrders > 0 ? 'text-orange-500 font-semibold' : 'text-gray-400' }}">Live</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ $activeOrders }}</p>
        <p class="text-sm text-gray-500 mt-1">Pesanan Aktif</p>
    </div>
    <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div class="flex items-center justify-between mb-3">
            <div class="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <i class="fa-solid fa-table-cells text-purple-600"></i>
            </div>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ $availableTables }}<span class="text-base text-gray-400">/{{ $totalTables }}</span></p>
        <p class="text-sm text-gray-500 mt-1">Meja Tersedia</p>
    </div>
</div>

<div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
    <!-- Chart Pendapatan 7 Hari -->
    <div class="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 class="font-semibold text-gray-900 mb-4">Pendapatan 7 Hari Terakhir</h3>
        <canvas id="weekChart" height="120"></canvas>
    </div>

    <!-- Menu Terlaris -->
    <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 class="font-semibold text-gray-900 mb-4">Menu Terlaris Hari Ini</h3>
        @forelse($topMenusToday as $i => $item)
        <div class="flex items-center gap-3 py-2.5 {{ !$loop->last ? 'border-b border-gray-50' : '' }}">
            <span class="w-6 h-6 rounded-full {{ $i === 0 ? 'bg-yellow-100 text-yellow-600' : ($i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-50 text-orange-400') }} flex items-center justify-center text-xs font-bold">{{ $i+1 }}</span>
            <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ $item->menu->name }}</p>
                <p class="text-xs text-gray-400">{{ $item->total_qty }} porsi</p>
            </div>
        </div>
        @empty
        <p class="text-sm text-gray-400 text-center py-6">Belum ada penjualan hari ini</p>
        @endforelse
    </div>
</div>

<!-- Pesanan Aktif -->
@if($pendingOrders->count() > 0)
<div class="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
    <div class="flex items-center gap-2 mb-3">
        <div class="w-2 h-2 bg-red-500 rounded-full pulse-ring"></div>
        <h3 class="font-semibold text-red-700">{{ $pendingOrders->count() }} Pesanan Menunggu Konfirmasi</h3>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        @foreach($pendingOrders as $order)
        <div class="bg-white rounded-xl p-4 border border-red-100">
            <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-gray-900 text-sm">{{ $order->table?->name ?? 'Takeaway' }}</span>
                <span class="text-xs text-gray-400">{{ $order->created_at->diffForHumans() }}</span>
            </div>
            <p class="text-xs text-gray-500 mb-3">{{ $order->items->count() }} item • #{{ $order->order_number }}</p>
            <div class="flex gap-2">
                <form action="{{ route('orders.update-status', $order) }}" method="POST" class="flex-1">
                    @csrf @method('PATCH')
                    <input type="hidden" name="status" value="confirmed">
                    <button class="w-full bg-orange-500 text-white text-xs py-1.5 rounded-lg font-medium hover:bg-orange-600 transition-colors">Konfirmasi</button>
                </form>
                <a href="{{ route('orders.show', $order) }}" class="px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50">Detail</a>
            </div>
        </div>
        @endforeach
    </div>
</div>
@endif

<!-- Pesanan Dalam Proses -->
@if($activeOrdersList->count() > 0)
<div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
    <h3 class="font-semibold text-gray-900 mb-4">Pesanan Dalam Proses ({{ $activeOrdersList->count() }})</h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @foreach($activeOrdersList as $order)
        <div class="border border-gray-100 rounded-xl p-4 hover:border-orange-200 transition-colors">
            <div class="flex items-center justify-between mb-2">
                <span class="font-semibold text-gray-900">{{ $order->table?->name ?? 'Takeaway' }}</span>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    {{ $order->status === 'preparing' ? 'bg-orange-100 text-orange-700' : ($order->status === 'ready' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700') }}">
                    {{ $order->status_label }}
                </span>
            </div>
            <p class="text-xs text-gray-400 mb-2">{{ $order->items->count() }} item • {{ $order->created_at->diffForHumans() }}</p>
            <a href="{{ route('orders.show', $order) }}" class="text-xs text-orange-500 font-medium hover:underline">Lihat detail →</a>
        </div>
        @endforeach
    </div>
</div>
@endif
@endsection

@push('scripts')
<script>
const ctx = document.getElementById('weekChart').getContext('2d');
new Chart(ctx, {
    type: 'bar',
    data: {
        labels: @json($weekLabels),
        datasets: [{
            label: 'Pendapatan (Rp)',
            data: @json($weekData),
            backgroundColor: 'rgba(249, 115, 22, 0.8)',
            borderRadius: 8,
            borderSkipped: false,
        }]
    },
    options: {
        responsive: true,
        plugins: { legend: { display: false } },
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
window.refreshOrders = () => location.reload();
</script>
@endpush
