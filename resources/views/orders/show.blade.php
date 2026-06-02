@extends('layouts.app')
@section('title', 'Detail Pesanan')
@section('page-title', 'Detail Pesanan')

@section('content')
<div class="max-w-2xl mx-auto">
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <!-- Header -->
        <div class="px-6 py-5 border-b border-gray-100 bg-gray-50">
            <div class="flex items-center justify-between">
                <div>
                    <h2 class="text-xl font-bold text-gray-900">{{ $order->order_number }}</h2>
                    <p class="text-sm text-gray-500 mt-0.5">{{ $order->created_at->format('d M Y, H:i') }}</p>
                </div>
                <span class="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold
                    {{ $order->status === 'pending' ? 'bg-red-100 text-red-700' :
                       ($order->status === 'preparing' ? 'bg-orange-100 text-orange-700' :
                       ($order->status === 'ready' ? 'bg-green-100 text-green-700' :
                       ($order->status === 'completed' ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-700'))) }}">
                    {{ $order->status_label }}
                </span>
            </div>
        </div>

        <!-- Info -->
        <div class="px-6 py-4 grid grid-cols-3 gap-4 border-b border-gray-100">
            <div>
                <p class="text-xs text-gray-400 uppercase tracking-wide">Meja</p>
                <p class="font-semibold text-gray-900 mt-0.5">{{ $order->table?->name ?? 'Takeaway' }}</p>
            </div>
            <div>
                <p class="text-xs text-gray-400 uppercase tracking-wide">Pelanggan</p>
                <p class="font-semibold text-gray-900 mt-0.5">{{ $order->customer_name ?? '-' }}</p>
            </div>
            <div>
                <p class="text-xs text-gray-400 uppercase tracking-wide">Tipe</p>
                <p class="font-semibold text-gray-900 mt-0.5">{{ $order->type === 'dine_in' ? 'Makan di Sini' : 'Bawa Pulang' }}</p>
            </div>
        </div>

        <!-- Items -->
        <div class="px-6 py-4 border-b border-gray-100">
            <h3 class="font-semibold text-gray-900 mb-3">Item Pesanan</h3>
            <div class="space-y-3">
                @foreach($order->items as $item)
                <div class="flex items-start justify-between">
                    <div class="flex items-start gap-3">
                        <span class="w-7 h-7 bg-orange-100 text-orange-700 rounded-lg flex items-center justify-center text-sm font-bold shrink-0">{{ $item->quantity }}</span>
                        <div>
                            <p class="font-medium text-gray-900">{{ $item->menu->name }}</p>
                            @if($item->notes) <p class="text-xs text-gray-400 mt-0.5">{{ $item->notes }}</p> @endif
                            <div class="flex items-center gap-2 mt-1">
                                <span class="text-xs px-2 py-0.5 rounded-full {{ $item->status === 'ready' ? 'bg-green-100 text-green-700' : ($item->status === 'preparing' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500') }}">
                                    {{ ucfirst($item->status) }}
                                </span>
                                @if(!in_array($order->status, ['completed','cancelled']))
                                <form action="{{ route('order-items.update-status', $item) }}" method="POST" class="inline">
                                    @csrf @method('PATCH')
                                    <select name="status" onchange="this.form.submit()" class="text-xs border border-gray-200 rounded-lg px-1.5 py-0.5 text-gray-600">
                                        <option value="pending" {{ $item->status === 'pending' ? 'selected' : '' }}>Pending</option>
                                        <option value="preparing" {{ $item->status === 'preparing' ? 'selected' : '' }}>Dimasak</option>
                                        <option value="ready" {{ $item->status === 'ready' ? 'selected' : '' }}>Siap</option>
                                        <option value="served" {{ $item->status === 'served' ? 'selected' : '' }}>Disajikan</option>
                                    </select>
                                </form>
                                @endif
                            </div>
                        </div>
                    </div>
                    <p class="font-medium text-gray-900 shrink-0">Rp {{ number_format($item->subtotal, 0, ',', '.') }}</p>
                </div>
                @endforeach
            </div>
        </div>

        <!-- Totals -->
        <div class="px-6 py-4 border-b border-gray-100 space-y-2">
            <div class="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span><span>Rp {{ number_format($order->subtotal, 0, ',', '.') }}</span>
            </div>
            <div class="flex justify-between text-sm text-gray-600">
                <span>PPN 11%</span><span>Rp {{ number_format($order->tax, 0, ',', '.') }}</span>
            </div>
            @if($order->discount > 0)
            <div class="flex justify-between text-sm text-green-600">
                <span>Diskon</span><span>-Rp {{ number_format($order->discount, 0, ',', '.') }}</span>
            </div>
            @endif
            <div class="flex justify-between font-bold text-gray-900 text-lg pt-2 border-t border-gray-100">
                <span>Total</span><span>Rp {{ number_format($order->total, 0, ',', '.') }}</span>
            </div>
        </div>

        <!-- Payment Section -->
        <div class="px-6 py-5">
            @if($order->payment_status === 'paid')
            <div class="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                <div class="text-2xl mb-1">✅</div>
                <p class="font-semibold text-green-700">Pembayaran Lunas</p>
                <p class="text-sm text-green-600 mt-1">
                    {{ strtoupper($order->payment_method) }} • Dibayar: Rp {{ number_format($order->paid_amount, 0, ',', '.') }}
                    @if($order->change_amount > 0) • Kembalian: Rp {{ number_format($order->change_amount, 0, ',', '.') }} @endif
                </p>
                <p class="text-xs text-green-500 mt-1">{{ $order->paid_at?->format('d M Y, H:i') }}</p>
            </div>
            @else
            <div x-data="{ method: 'cash', paid: '' }">
                <h3 class="font-semibold text-gray-900 mb-3">Proses Pembayaran</h3>
                <div class="grid grid-cols-3 gap-2 mb-4">
                    @foreach(['cash' => '💵 Tunai', 'transfer' => '🏦 Transfer', 'qris' => '📱 QRIS'] as $val => $label)
                    <button type="button" @click="method='{{ $val }}'"
                            :class="method === '{{ $val }}' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600'"
                            class="border-2 rounded-xl py-2.5 text-sm font-medium transition-all">{{ $label }}</button>
                    @endforeach
                </div>
                <div x-show="method === 'cash'" class="mb-4">
                    <label class="block text-sm text-gray-600 mb-1">Jumlah Bayar</label>
                    <input type="number" x-model="paid" placeholder="Masukkan jumlah uang"
                           class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
                    <p x-show="paid >= {{ $order->total }}" class="text-xs text-green-600 mt-1">
                        Kembalian: Rp <span x-text="(paid - {{ $order->total }}).toLocaleString('id-ID')"></span>
                    </p>
                </div>
                <form action="{{ route('orders.payment', $order) }}" method="POST">
                    @csrf
                    <input type="hidden" name="payment_method" :value="method">
                    <input type="hidden" name="paid_amount" :value="method !== 'cash' ? {{ $order->total }} : paid">
                    <button type="submit" class="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold transition-colors">
                        Konfirmasi Pembayaran — Rp {{ number_format($order->total, 0, ',', '.') }}
                    </button>
                </form>
            </div>
            @endif
        </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-3 mt-4">
        <a href="{{ route('orders.index') }}" class="flex-1 text-center py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">← Kembali</a>
        @if(!in_array($order->status, ['completed','cancelled']))
        <form action="{{ route('orders.update-status', $order) }}" method="POST" class="flex-1">
            @csrf @method('PATCH')
            <input type="hidden" name="status" value="{{ $order->status === 'pending' ? 'confirmed' : ($order->status === 'confirmed' ? 'preparing' : ($order->status === 'preparing' ? 'ready' : 'served')) }}">
            <button type="submit" class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl text-sm font-medium transition-colors">
                @if($order->status === 'pending') ✓ Konfirmasi
                @elseif($order->status === 'confirmed') 🔥 Mulai Masak
                @elseif($order->status === 'preparing') ✅ Tandai Siap
                @else 🍽️ Sudah Disajikan
                @endif
            </button>
        </form>
        @endif
    </div>
</div>
@endsection
