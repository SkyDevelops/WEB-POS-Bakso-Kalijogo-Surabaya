@extends('layouts.app')
@section('title', 'Kasir')
@section('page-title', 'Kasir')

@section('content')
<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4" id="tables-grid">
    @foreach($tables as $table)
    @php $active = $table->activeOrder; @endphp
    <a href="{{ $active ? route('orders.show', $active) : '#' }}"
       class="bg-white rounded-2xl border-2 p-4 text-center transition-all hover:shadow-md
           {{ $table->status === 'available' ? 'border-green-200 hover:border-green-400' :
              ($table->status === 'occupied' ? 'border-orange-300 hover:border-orange-400' : 'border-gray-200') }}">
        <div class="text-3xl mb-2">
            {{ $table->status === 'available' ? '🟢' : ($table->status === 'occupied' ? '🔴' : '🟡') }}
        </div>
        <h3 class="font-bold text-gray-900 text-sm">{{ $table->name }}</h3>
        <p class="text-xs text-gray-400 mt-0.5">{{ $table->capacity }} kursi</p>
        @if($active)
        <div class="mt-3 pt-3 border-t border-gray-100">
            <p class="text-xs font-semibold text-orange-600">{{ $active->items->count() }} item</p>
            <p class="text-sm font-bold text-gray-900 mt-0.5">Rp {{ number_format($active->total, 0, ',', '.') }}</p>
            <span class="inline-block mt-1 px-2 py-0.5 rounded-full text-xs
                {{ $active->payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700' }}">
                {{ $active->payment_status === 'paid' ? 'Lunas' : 'Belum Bayar' }}
            </span>
        </div>
        @else
        <p class="mt-2 text-xs text-green-600 font-medium">Tersedia</p>
        @endif
    </a>
    @endforeach
</div>
<div class="flex items-center gap-6 mt-6 px-2">
    <div class="flex items-center gap-2"><span class="w-3 h-3 bg-green-400 rounded-full"></span><span class="text-sm text-gray-500">Tersedia</span></div>
    <div class="flex items-center gap-2"><span class="w-3 h-3 bg-orange-400 rounded-full"></span><span class="text-sm text-gray-500">Terisi</span></div>
    <div class="flex items-center gap-2"><span class="w-3 h-3 bg-yellow-400 rounded-full"></span><span class="text-sm text-gray-500">Direservasi</span></div>
</div>
@endsection
@push('scripts')
<script>window.refreshCashier = () => location.reload();</script>
@endpush
