<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'BaksoPOS') — Sistem POS Bakso</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js" defer></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://js.pusher.com/8.2.0/pusher.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        [x-cloak] { display: none !important; }
        @keyframes pulse-ring { 0%{transform:scale(.8);opacity:1} 100%{transform:scale(1.5);opacity:0} }
        .pulse-ring { animation: pulse-ring 1.5s cubic-bezier(.215,.61,.355,1) infinite; }
    </style>
    @stack('styles')
</head>
<body class="bg-gray-50 font-sans antialiased">
<div class="flex min-h-screen" x-data="{ sidebarOpen: false }">

    <aside class="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 shadow-lg transform transition-transform duration-300"
           :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'">
        <div class="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
            <div class="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                <span class="text-white text-lg">🍲</span>
            </div>
            <div>
                <h1 class="font-bold text-gray-900 text-lg leading-none">BaksoPOS</h1>
                <p class="text-xs text-gray-400">Sistem Kasir Digital</p>
            </div>
        </div>
        <nav class="px-4 py-4 space-y-1 overflow-y-auto" style="height: calc(100% - 130px)">
            <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 mb-2">Utama</p>
            <a href="{{ route('dashboard') }}" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all {{ request()->routeIs('dashboard') ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600' }}">
                <i class="fa-solid fa-house w-5"></i> Dashboard
            </a>
            <a href="{{ route('orders.index') }}" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all {{ request()->routeIs('orders.*') ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600' }}">
                <i class="fa-solid fa-receipt w-5"></i>
                <span>Pesanan</span>
                <span id="pending-badge" class="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full hidden">0</span>
            </a>
            <a href="{{ route('cashier.index') }}" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all {{ request()->routeIs('cashier.*') ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600' }}">
                <i class="fa-solid fa-cash-register w-5"></i> Kasir
            </a>
            <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 mt-4 mb-2">Manajemen</p>
            <a href="{{ route('tables.index') }}" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all {{ request()->routeIs('tables.*') ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600' }}">
                <i class="fa-solid fa-table-cells w-5"></i> Meja & QR Code
            </a>
            <a href="{{ route('admin.menu') }}" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all {{ request()->routeIs('admin.menu*') ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600' }}">
                <i class="fa-solid fa-bowl-food w-5"></i> Menu
            </a>
            <a href="{{ route('reports.index') }}" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all {{ request()->routeIs('reports.*') ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600' }}">
                <i class="fa-solid fa-chart-line w-5"></i> Laporan Keuangan
            </a>
        </nav>
        <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-white">
            <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
                    <span class="text-orange-600 font-bold text-sm">{{ substr(auth()->user()->name, 0, 1) }}</span>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">{{ auth()->user()->name }}</p>
                    <p class="text-xs text-gray-400 capitalize">{{ auth()->user()->role }}</p>
                </div>
                <a href="{{ route('logout') }}" onclick="event.preventDefault(); document.getElementById('logout-form').submit();" class="text-gray-400 hover:text-red-500">
                    <i class="fa-solid fa-right-from-bracket"></i>
                </a>
            </div>
            <form id="logout-form" action="{{ route('logout') }}" method="POST" class="hidden">@csrf</form>
        </div>
    </aside>

    <div class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" x-show="sidebarOpen" @click="sidebarOpen=false" x-cloak></div>

    <main class="flex-1 lg:ml-64 min-h-screen">
        <header class="sticky top-0 z-30 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
            <div class="flex items-center gap-4">
                <button @click="sidebarOpen=!sidebarOpen" class="lg:hidden text-gray-500">
                    <i class="fa-solid fa-bars text-xl"></i>
                </button>
                <div>
                    <h2 class="font-semibold text-gray-900">@yield('page-title', 'Dashboard')</h2>
                    <p class="text-xs text-gray-400">{{ now()->translatedFormat('l, d F Y') }}</p>
                </div>
            </div>
            <div class="flex items-center gap-3">
                <div class="relative" x-data="{ open: false }">
                    <button @click="open=!open" class="relative w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-orange-100">
                        <i class="fa-solid fa-bell text-gray-600"></i>
                        <span id="notif-dot" class="hidden absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full pulse-ring"></span>
                    </button>
                    <div x-show="open" @click.outside="open=false" x-cloak class="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                        <div class="px-4 py-3 border-b border-gray-100">
                            <span class="font-semibold text-gray-900 text-sm">Notifikasi</span>
                        </div>
                        <div id="notif-list" class="max-h-64 overflow-y-auto">
                            <div class="px-4 py-8 text-center text-gray-400 text-sm">
                                <i class="fa-solid fa-bell-slash text-2xl mb-2 block"></i>Belum ada notifikasi
                            </div>
                        </div>
                        <div class="px-4 py-3 border-t border-gray-100">
                            <a href="{{ route('orders.index') }}" class="block text-center text-xs text-orange-500 font-medium hover:underline">Lihat semua pesanan →</a>
                        </div>
                    </div>
                </div>
            </div>
        </header>
        <div class="p-6">
            @if(session('success'))
            <div class="mb-4 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-2">
                <i class="fa-solid fa-circle-check"></i> {{ session('success') }}
            </div>
            @endif
            @if(session('error'))
            <div class="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2">
                <i class="fa-solid fa-circle-exclamation"></i> {{ session('error') }}
            </div>
            @endif
            @yield('content')
        </div>
    </main>
</div>

<div id="toast" class="fixed bottom-6 right-6 z-50 hidden transition-all">
    <div class="bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3">
        <span id="toast-icon">🔔</span>
        <p id="toast-message" class="text-sm font-medium"></p>
    </div>
</div>

<script>
const pusher = new Pusher('{{ config("broadcasting.connections.pusher.key") }}', {
    cluster: '{{ config("broadcasting.connections.pusher.options.cluster") }}'
});
const ordersChannel = pusher.subscribe('orders');
let notifications = [];

function showToast(message, icon = '🔔') {
    const toast = document.getElementById('toast');
    document.getElementById('toast-message').textContent = message;
    document.getElementById('toast-icon').textContent = icon;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 4000);
}

function addNotification(message, orderId) {
    notifications.unshift({ message, orderId, time: new Date().toLocaleTimeString('id-ID') });
    if (notifications.length > 10) notifications.pop();
    document.getElementById('notif-dot').classList.remove('hidden');
    const badge = document.getElementById('pending-badge');
    const count = parseInt(badge.textContent || '0') + 1;
    badge.textContent = count;
    badge.classList.remove('hidden');
    document.getElementById('notif-list').innerHTML = notifications.map(n => `
        <a href="/orders/${n.orderId}" class="block px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0">
            <p class="text-sm text-gray-800">${n.message}</p>
            <p class="text-xs text-gray-400 mt-0.5">${n.time}</p>
        </a>`).join('');
}

ordersChannel.bind('order.created', function(data) {
    const tableName = data.order.table?.name || 'Takeaway';
    addNotification('🆕 Pesanan baru dari ' + tableName + ' — #' + data.order.order_number, data.order.id);
    showToast('Pesanan baru dari ' + tableName + '!', '🆕');
    if (window.refreshOrders) window.refreshOrders();
});

ordersChannel.bind('order.updated', function(data) {
    if (data.order.status === 'ready') showToast('Pesanan #' + data.order.order_number + ' SIAP disajikan!', '✅');
    if (window.refreshOrders) window.refreshOrders();
    if (window.refreshCashier) window.refreshCashier();
});
</script>
@stack('scripts')
</body>
</html>
