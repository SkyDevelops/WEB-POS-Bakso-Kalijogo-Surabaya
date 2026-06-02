<div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
    <div class="px-4 py-3 border-b border-gray-50 flex items-center justify-between
        {{ $order->status === 'pending' ? 'bg-red-50 border-red-100' : ($order->status === 'ready' ? 'bg-green-50 border-green-100' : '') }}">
        <div>
            <h4 class="font-bold text-gray-900">{{ $order->table?->name ?? 'Takeaway' }}</h4>
            <p class="text-xs text-gray-400">{{ $order->order_number }}</p>
        </div>
        <div class="text-right">
            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold
                {{ $order->status === 'pending' ? 'bg-red-100 text-red-700' :
                   ($order->status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                   ($order->status === 'preparing' ? 'bg-orange-100 text-orange-700' :
                   ($order->status === 'ready' ? 'bg-green-100 text-green-700' :
                   ($order->status === 'served' ? 'bg-teal-100 text-teal-700' :
                   ($order->status === 'completed' ? 'bg-gray-100 text-gray-600' : 'bg-red-100 text-red-600'))))) }}">
                {{ $order->status_label }}
            </span>
            <p class="text-xs text-gray-400 mt-0.5">{{ $order->created_at->format('H:i') }}</p>
        </div>
    </div>
    <div class="px-4 py-3 space-y-1.5">
        @foreach($order->items->take(4) as $item)
        <div class="flex items-center justify-between text-sm">
            <span class="text-gray-700">{{ $item->quantity }}× {{ $item->menu->name }}</span>
            <span class="{{ $item->status === 'ready' ? 'text-green-600' : ($item->status === 'preparing' ? 'text-orange-500' : 'text-gray-400') }} text-xs">
                {{ $item->status === 'preparing' ? '🔥' : ($item->status === 'ready' ? '✅' : '⏳') }}
            </span>
        </div>
        @endforeach
        @if($order->items->count() > 4)
        <p class="text-xs text-gray-400">+{{ $order->items->count() - 4 }} item lainnya</p>
        @endif
    </div>
    <div class="px-4 py-3 border-t border-gray-50 flex items-center justify-between">
        <div>
            <p class="text-sm font-bold text-gray-900">Rp {{ number_format($order->total, 0, ',', '.') }}</p>
            <p class="text-xs {{ $order->payment_status === 'paid' ? 'text-green-600 font-medium' : 'text-gray-400' }}">
                {{ $order->payment_status === 'paid' ? '✓ Lunas' : 'Belum bayar' }}
            </p>
        </div>
        <div class="flex gap-2">
            <a href="{{ route('orders.show', $order) }}" class="px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Detail</a>
            @if(!in_array($order->status, ['completed','cancelled']))
            <button onclick="openStatusModal({{ $order->id }}, '{{ $order->order_number }}', '{{ $order->table?->name ?? 'Takeaway' }}')"
                    class="px-3 py-1.5 text-xs bg-orange-500 text-white rounded-lg hover:bg-orange-600">Update</button>
            @endif
        </div>
    </div>
</div>
