@extends('layouts.app')
@section('title', 'Manajemen Meja')
@section('page-title', 'Meja & QR Code')

@section('content')
<div class="flex items-center justify-between mb-6">
    <p class="text-sm text-gray-500">{{ $tables->count() }} meja terdaftar</p>
    <button onclick="document.getElementById('addTableModal').classList.remove('hidden')"
            class="bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-orange-600 flex items-center gap-2">
        <i class="fa-solid fa-plus"></i> Tambah Meja
    </button>
</div>

<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    @foreach($tables as $table)
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <!-- QR Code Preview -->
        <div class="flex justify-center mb-4">
            <div class="w-28 h-28 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center" id="qr-{{ $table->id }}">
                <div class="text-center">
                    <i class="fa-solid fa-qrcode text-3xl text-gray-300"></i>
                    <p class="text-xs text-gray-400 mt-1">QR Code</p>
                </div>
            </div>
        </div>

        <h3 class="font-bold text-gray-900 text-center text-lg">{{ $table->name }}</h3>
        <div class="flex items-center justify-center gap-2 mt-1 mb-3">
            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium
                {{ $table->status === 'available' ? 'bg-green-100 text-green-700' :
                   ($table->status === 'occupied' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700') }}">
                {{ ucfirst($table->status) }}
            </span>
            <span class="text-xs text-gray-400">{{ $table->capacity }} kursi</span>
        </div>

        <p class="text-xs text-gray-400 text-center font-mono bg-gray-50 rounded-lg py-1 px-2 mb-4 truncate">{{ $table->qr_code }}</p>

        <div class="grid grid-cols-2 gap-2">
            <a href="{{ route('tables.qr', $table) }}" class="text-center py-2 border border-orange-200 text-orange-600 rounded-xl text-xs font-medium hover:bg-orange-50">
                <i class="fa-solid fa-qrcode mr-1"></i> Cetak QR
            </a>
            <a href="{{ route('menu.index', $table->qr_code) }}" target="_blank" class="text-center py-2 border border-blue-200 text-blue-600 rounded-xl text-xs font-medium hover:bg-blue-50">
                <i class="fa-solid fa-external-link mr-1"></i> Preview
            </a>
        </div>
        <div class="grid grid-cols-2 gap-2 mt-2">
            <form action="{{ route('tables.regenerate-qr', $table) }}" method="POST">
                @csrf
                <button class="w-full py-2 border border-gray-200 text-gray-500 rounded-xl text-xs font-medium hover:bg-gray-50">
                    <i class="fa-solid fa-rotate mr-1"></i> Ganti QR
                </button>
            </form>
            <form action="{{ route('tables.destroy', $table) }}" method="POST" onsubmit="return confirm('Hapus meja ini?')">
                @csrf @method('DELETE')
                <button class="w-full py-2 border border-red-200 text-red-500 rounded-xl text-xs font-medium hover:bg-red-50">
                    <i class="fa-solid fa-trash mr-1"></i> Hapus
                </button>
            </form>
        </div>
    </div>
    @endforeach
</div>

<!-- Modal Tambah Meja -->
<div id="addTableModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <h3 class="font-bold text-gray-900 text-lg mb-4">Tambah Meja Baru</h3>
        <form action="{{ route('tables.store') }}" method="POST" class="space-y-4">
            @csrf
            <div>
                <label class="block text-sm text-gray-600 mb-1">Nama Meja</label>
                <input type="text" name="name" placeholder="Contoh: Meja 11" required
                       class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
            </div>
            <div>
                <label class="block text-sm text-gray-600 mb-1">Kapasitas Kursi</label>
                <input type="number" name="capacity" value="4" min="1" max="20"
                       class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
            </div>
            <div class="flex gap-3 pt-2">
                <button type="button" onclick="document.getElementById('addTableModal').classList.add('hidden')"
                        class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600">Batal</button>
                <button type="submit" class="flex-1 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium hover:bg-orange-600">Tambah</button>
            </div>
        </form>
    </div>
</div>
@endsection
