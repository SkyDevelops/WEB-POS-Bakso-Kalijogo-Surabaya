@php
$colors = [
    'pending'   => 'bg-yellow-100 text-yellow-700',
    'confirmed' => 'bg-blue-100 text-blue-700',
    'preparing' => 'bg-orange-100 text-orange-700',
    'ready'     => 'bg-green-100 text-green-700',
    'served'    => 'bg-teal-100 text-teal-700',
    'completed' => 'bg-gray-100 text-gray-500',
    'cancelled' => 'bg-red-100 text-red-500',
];
@endphp
<div class="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition order-row" data-order-id="{{ $order->id }}">
    <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
            <span class="font-medium text-gray-800 text-sm">{{ $order->order_number }}</span>
            @if($order->table)
                <span class="text-xs text-gray-400">• {{ $order->table->name }}</span>
            @else
                <span class="text-xs text-gray-400">• Takeaway</span>
            @endif
        </div>
        <div class="text-xs text-gray-400 mt-0.5">
            {{ $order->items->count() }} item • {{ $order->created_at->diffForHumans() }}
        </div>
    </div>
    <div class="text-right">
        <div class="text-sm font-semibold text-gray-700">Rp {{ number_format($order->total, 0, ',', '.') }}</div>
        <span class="status-badge {{ $colors[$order->status] ?? 'bg-gray-100 text-gray-500' }} mt-1 inline-block order-status">
            {{ $order->status_label }}
        </span>
    </div>
</div>
