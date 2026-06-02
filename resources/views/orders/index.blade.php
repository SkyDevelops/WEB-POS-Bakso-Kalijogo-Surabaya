@extends('layouts.app')
@section('title', 'Pesanan')
@section('page-title', 'Manajemen Pesanan')

@section('content')
<!-- Filter Status -->
<div class="flex flex-wrap gap-2 mb-6">
    @foreach(['all'=>'Semua','pending'=>'Pending','confirmed'=>'Dikonfirmasi','preparing'=>'Dimasak','ready'=>'Siap','served'=>'Disajikan','completed'=>'Selesai'] as $val => $label)
    <a href="{{ route('orders.index', ['status' => $val]) }}"
       class="px-4 py-2 rounded-xl text-sm font-medium transition-all {{ $status === $val ? 'bg-orange-500 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300' }}">
        {{ $label }}
    </a>
    @endforeach
    <div class="ml-auto flex items-center gap-2">
        <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span class="text-xs text-gray-500">Realtime aktif</span>
    </div>
</div>

<!-- Orders Grid -->
<div id="orders-container">
    @if($orders->isEmpty())
    <div class="bg-white rounded-2xl p-12 text-center border border-gray-100">
        <div class="text-5xl mb-4">🍲</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-1">Belum ada pesanan</h3>
        <p class="text-sm text-gray-400">Pesanan baru akan muncul otomatis di sini</p>
    </div>
    @else
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        @foreach($orders as $order)
        @include('orders.partials.card', ['order' => $order])
        @endforeach
    </div>
    @endif
</div>

<!-- Modal Update Status -->
<div id="statusModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 class="font-bold text-gray-900 text-lg mb-4">Update Status Pesanan</h3>
        <div id="modalOrderInfo" class="mb-4 p-3 bg-gray-50 rounded-xl text-sm text-gray-600"></div>
        <form id="statusForm" method="POST">
            @csrf @method('PATCH')
            <div class="grid grid-cols-2 gap-2 mb-4">
                @foreach(['confirmed'=>['Konfirmasi','blue'],'preparing'=>['Sedang Dimasak','orange'],'ready'=>['Siap Disajikan','green'],'served'=>['Sudah Disajikan','teal'],'completed'=>['Selesai','gray'],'cancelled'=>['Batalkan','red']] as $val => [$label, $color])
                <button type="button" onclick="setStatus('{{ $val }}')"
                        class="status-btn px-3 py-2.5 rounded-xl text-sm font-medium border-2 transition-all text-left"
                        data-status="{{ $val }}"
                        data-class="border-{{ $color }}-300 bg-{{ $color }}-50 text-{{ $color }}-700">
                    {{ $label }}
                </button>
                @endforeach
            </div>
            <input type="hidden" name="status" id="selectedStatus">
            <div class="flex gap-3">
                <button type="button" onclick="closeStatusModal()" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Batal</button>
                <button type="submit" class="flex-1 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium hover:bg-orange-600">Simpan</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
function openStatusModal(orderId, orderNumber, tableName) {
    document.getElementById('statusModal').classList.remove('hidden');
    document.getElementById('statusForm').action = '/orders/' + orderId + '/status';
    document.getElementById('modalOrderInfo').innerHTML = '<strong>' + orderNumber + '</strong> — ' + tableName;
}
function closeStatusModal() {
    document.getElementById('statusModal').classList.add('hidden');
    document.getElementById('selectedStatus').value = '';
    document.querySelectorAll('.status-btn').forEach(b => b.classList.remove('ring-2','ring-offset-2','ring-orange-500'));
}
function setStatus(status) {
    document.getElementById('selectedStatus').value = status;
    document.querySelectorAll('.status-btn').forEach(b => {
        b.classList.toggle('ring-2', b.dataset.status === status);
        b.classList.toggle('ring-offset-2', b.dataset.status === status);
        b.classList.toggle('ring-orange-500', b.dataset.status === status);
    });
}

window.refreshOrders = () => {
    fetch(window.location.href, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then(r => r.json())
        .then(orders => {
            if (orders.length === 0) {
                document.getElementById('orders-container').innerHTML = `
                    <div class="bg-white rounded-2xl p-12 text-center border border-gray-100">
                        <div class="text-5xl mb-4">🍲</div>
                        <h3 class="text-lg font-semibold text-gray-700 mb-1">Belum ada pesanan</h3>
                        <p class="text-sm text-gray-400">Pesanan baru akan muncul otomatis di sini</p>
                    </div>`;
            }
            // For complex re-renders, reload the page to keep Blade logic intact
            location.reload();
        });
};
</script>
@endpush
