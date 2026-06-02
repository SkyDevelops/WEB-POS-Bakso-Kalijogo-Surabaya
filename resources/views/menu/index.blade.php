<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Menu — {{ $table?->name ?? 'BaksoPOS' }}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js" defer></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://js.pusher.com/8.2.0/pusher.min.js"></script>
    <style>[x-cloak]{display:none!important} .category-tab.active{border-bottom:2px solid #f97316;color:#ea580c;font-weight:600;}</style>
</head>
<body class="bg-gray-50" x-data="menuApp()">

<!-- Header -->
<div class="sticky top-0 z-30 bg-white border-b border-gray-100 shadow-sm">
    <div class="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
        <div>
            <h1 class="font-bold text-gray-900 text-lg">🍲 Bakso Spesial</h1>
            <p class="text-xs text-gray-400">{{ $table?->name ?? 'Menu Digital' }}</p>
        </div>
        <button @click="showCart=true" class="relative bg-orange-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2">
            <i class="fa-solid fa-bag-shopping"></i>
            <span x-text="totalItems"></span> item
            <span x-show="totalItems > 0" class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center" x-text="totalItems"></span>
        </button>
    </div>

    <!-- Category Tabs -->
    <div class="max-w-lg mx-auto px-4 flex gap-1 overflow-x-auto pb-0" style="scrollbar-width:none">
        @foreach($categories as $cat)
        <button @click="activeCategory={{ $cat->id }}"
                :class="activeCategory === {{ $cat->id }} ? 'border-b-2 border-orange-500 text-orange-600 font-semibold' : 'text-gray-500'"
                class="px-4 py-2.5 text-sm whitespace-nowrap transition-colors">
            {{ $cat->icon }} {{ $cat->name }}
        </button>
        @endforeach
    </div>
</div>

<!-- Status pesanan aktif -->
@if($activeOrder)
<div class="max-w-lg mx-auto px-4 mt-4">
    <div class="bg-orange-50 border border-orange-200 rounded-2xl p-4">
        <div class="flex items-center gap-2 mb-1">
            <div class="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
            <span class="font-semibold text-orange-800 text-sm">Pesanan Aktif — {{ $activeOrder->status_label }}</span>
        </div>
        <p class="text-xs text-orange-600">{{ $activeOrder->items->count() }} item • {{ $activeOrder->order_number }}</p>
        <button @click="showActiveOrder=true" class="mt-2 text-xs text-orange-600 font-medium underline">Lihat detail pesanan →</button>
    </div>
</div>
@endif

<!-- Menu Items -->
<div class="max-w-lg mx-auto px-4 py-4 space-y-8">
    @foreach($categories as $cat)
    <div x-show="activeCategory === {{ $cat->id }}" x-cloak>
        <h2 class="font-bold text-gray-900 mb-3">{{ $cat->icon }} {{ $cat->name }}</h2>
        <div class="space-y-3">
            @forelse($cat->availableMenus as $menu)
            <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
                <div class="w-16 h-16 rounded-xl overflow-hidden bg-orange-50 shrink-0 flex items-center justify-center">
                    @if($menu->image)
                    <img src="{{ asset('storage/'.$menu->image) }}" alt="{{ $menu->name }}" class="w-full h-full object-cover">
                    @else
                    <span class="text-2xl">🍲</span>
                    @endif
                </div>
                <div class="flex-1 min-w-0">
                    <h3 class="font-semibold text-gray-900">{{ $menu->name }}</h3>
                    @if($menu->description)
                    <p class="text-xs text-gray-400 mt-0.5 line-clamp-1">{{ $menu->description }}</p>
                    @endif
                    <p class="font-bold text-orange-600 mt-1">Rp {{ number_format($menu->price, 0, ',', '.') }}</p>
                </div>
                <div class="shrink-0">
                    <template x-if="!cart[{{ $menu->id }}]">
                        <button @click="addToCart({{ $menu->id }}, '{{ addslashes($menu->name) }}', {{ $menu->price }})"
                                class="w-9 h-9 bg-orange-500 hover:bg-orange-600 text-white rounded-xl flex items-center justify-center transition-colors">
                            <i class="fa-solid fa-plus text-sm"></i>
                        </button>
                    </template>
                    <template x-if="cart[{{ $menu->id }}]">
                        <div class="flex items-center gap-2">
                            <button @click="removeFromCart({{ $menu->id }})" class="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center">
                                <i class="fa-solid fa-minus text-xs text-gray-600"></i>
                            </button>
                            <span class="w-5 text-center font-bold text-gray-900 text-sm" x-text="cart[{{ $menu->id }}].qty"></span>
                            <button @click="addToCart({{ $menu->id }}, '{{ addslashes($menu->name) }}', {{ $menu->price }})" class="w-8 h-8 bg-orange-500 text-white rounded-lg flex items-center justify-center">
                                <i class="fa-solid fa-plus text-xs"></i>
                            </button>
                        </div>
                    </template>
                </div>
            </div>
            @empty
            <p class="text-center text-gray-400 text-sm py-6">Tidak ada menu tersedia</p>
            @endforelse
        </div>
    </div>
    @endforeach
</div>

<!-- Cart Modal -->
<div x-show="showCart" x-cloak class="fixed inset-0 z-50 flex items-end justify-center">
    <div class="absolute inset-0 bg-black bg-opacity-50" @click="showCart=false"></div>
    <div class="relative w-full max-w-lg bg-white rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col">
        <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 class="font-bold text-gray-900 text-lg">🛒 Keranjang Pesanan</h2>
            <button @click="showCart=false" class="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        <div class="overflow-y-auto flex-1 px-5 py-3">
            <template x-if="Object.keys(cart).length === 0">
                <div class="text-center py-10 text-gray-400">
                    <div class="text-4xl mb-2">🛒</div>
                    <p class="text-sm">Keranjang masih kosong</p>
                </div>
            </template>
            <template x-for="(item, id) in cart" :key="id">
                <div class="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
                    <div class="flex-1">
                        <p class="font-medium text-gray-900 text-sm" x-text="item.name"></p>
                        <p class="text-xs text-gray-400" x-text="'Rp ' + (item.price * item.qty).toLocaleString('id-ID')"></p>
                        <textarea :id="'notes-'+id" placeholder="Catatan (opsional)" rows="1"
                                  class="mt-1 w-full text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:border-orange-400 resize-none"></textarea>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button @click="removeFromCart(id)" class="w-7 h-7 bg-gray-100 rounded-lg flex items-center justify-center">
                            <i class="fa-solid fa-minus text-xs"></i>
                        </button>
                        <span class="w-5 text-center font-bold text-sm" x-text="item.qty"></span>
                        <button @click="addToCart(id, item.name, item.price)" class="w-7 h-7 bg-orange-500 text-white rounded-lg flex items-center justify-center">
                            <i class="fa-solid fa-plus text-xs"></i>
                        </button>
                    </div>
                </div>
            </template>
        </div>
        <div class="px-5 py-4 border-t border-gray-100">
            <div class="mb-3">
                <input type="text" x-model="customerName" placeholder="Nama pemesan (opsional)"
                       class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
            </div>
            <div class="flex items-center justify-between mb-4">
                <span class="text-gray-600 text-sm">Total</span>
                <span class="font-bold text-gray-900 text-lg" x-text="'Rp ' + totalPrice.toLocaleString('id-ID')"></span>
            </div>
            <button @click="submitOrder()" :disabled="Object.keys(cart).length === 0 || isSubmitting"
                    class="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white py-3.5 rounded-xl font-bold text-base transition-colors">
                <span x-show="!isSubmitting">🚀 Kirim Pesanan</span>
                <span x-show="isSubmitting">⏳ Mengirim...</span>
            </button>
        </div>
    </div>
</div>

<!-- Success Modal -->
<div x-show="orderSuccess" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
        <div class="text-6xl mb-4">🎉</div>
        <h2 class="text-xl font-bold text-gray-900 mb-2">Pesanan Terkirim!</h2>
        <p class="text-gray-500 text-sm mb-6">Pesanan Anda sedang diproses. Mohon tunggu sebentar.</p>
        <button @click="orderSuccess=false; showCart=false" class="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold">
            OK, Terima Kasih!
        </button>
    </div>
</div>

<script>
function menuApp() {
    return {
        activeCategory: {{ $categories->first()?->id ?? 0 }},
        cart: {},
        showCart: false,
        showActiveOrder: false,
        orderSuccess: false,
        isSubmitting: false,
        customerName: '',
        tableId: {{ $table?->id ?? 'null' }},
        existingOrderId: {{ $activeOrder?->id ?? 'null' }},

        get totalItems() {
            return Object.values(this.cart).reduce((s, i) => s + i.qty, 0);
        },
        get totalPrice() {
            return Object.values(this.cart).reduce((s, i) => s + (i.price * i.qty), 0);
        },
        addToCart(id, name, price) {
            id = String(id);
            if (this.cart[id]) { this.cart[id].qty++; }
            else { this.cart[id] = { name, price, qty: 1 }; }
        },
        removeFromCart(id) {
            id = String(id);
            if (this.cart[id] && this.cart[id].qty > 1) { this.cart[id].qty--; }
            else { delete this.cart[id]; this.cart = {...this.cart}; }
        },
        async submitOrder() {
            if (Object.keys(this.cart).length === 0) return;
            this.isSubmitting = true;
            const items = Object.entries(this.cart).map(([id, item]) => ({
                menu_id: parseInt(id), quantity: item.qty,
                notes: document.getElementById('notes-' + id)?.value || ''
            }));
            const payload = {
                table_id: this.tableId, items, customer_name: this.customerName,
                _token: document.querySelector('meta[name=csrf-token]').content
            };
            const url = this.existingOrderId ? '/orders/' + this.existingOrderId + '/add-items' : '/orders/customer';
            try {
                const res = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
                const data = await res.json();
                if (data.success) { this.cart = {}; this.orderSuccess = true; this.showCart = false; }
                else { alert('Gagal mengirim pesanan. Coba lagi.'); }
            } catch(e) { alert('Terjadi kesalahan. Coba lagi.'); }
            this.isSubmitting = false;
        }
    }
}

// Listen status update dari dapur
const pusher = new Pusher('{{ config("broadcasting.connections.pusher.key") }}', {
    cluster: '{{ config("broadcasting.connections.pusher.options.cluster") }}'
});
@if($table)
const tableChannel = pusher.subscribe('table.{{ $table->id }}');
tableChannel.bind('order.updated', function(data) {
    const statusMap = { pending:'Menunggu', confirmed:'Dikonfirmasi', preparing:'Sedang Dimasak', ready:'Siap Disajikan!', served:'Sudah Disajikan', completed:'Selesai' };
    if (data.order.status === 'ready') {
        alert('🎉 Pesanan Anda sudah siap disajikan!');
    }
});
@endif
</script>
</body>
</html>
