@extends('layouts.app')
@section('title', 'Manajemen Menu')
@section('page-title', 'Manajemen Menu')

@section('content')
<div class="flex items-center justify-between mb-6">
    <p class="text-sm text-gray-500">{{ $menus->total() }} item menu</p>
    <button onclick="openAddModal()" class="bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-orange-600 flex items-center gap-2">
        <i class="fa-solid fa-plus"></i> Tambah Menu
    </button>
</div>

<div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b border-gray-100">
            <tr>
                <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Menu</th>
                <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Kategori</th>
                <th class="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Harga</th>
                <th class="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stok</th>
                <th class="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th class="px-5 py-3"></th>
            </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
            @foreach($menus as $menu)
            <tr class="hover:bg-gray-50 transition-colors">
                <td class="px-5 py-3.5">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center shrink-0 overflow-hidden">
                            @if($menu->image)
                            <img src="{{ asset('storage/'.$menu->image) }}" class="w-full h-full object-cover">
                            @else
                            <span class="text-lg">🍲</span>
                            @endif
                        </div>
                        <div>
                            <p class="font-medium text-gray-900">{{ $menu->name }}</p>
                            @if($menu->description)
                            <p class="text-xs text-gray-400 truncate max-w-xs">{{ $menu->description }}</p>
                            @endif
                        </div>
                    </div>
                </td>
                <td class="px-5 py-3.5">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">
                        {{ $menu->category->icon }} {{ $menu->category->name }}
                    </span>
                </td>
                <td class="px-5 py-3.5 text-right font-medium text-gray-900">Rp {{ number_format($menu->price, 0, ',', '.') }}</td>
                <td class="px-5 py-3.5 text-center">
                    <span class="{{ $menu->stock < 10 ? 'text-red-600 font-semibold' : 'text-gray-600' }}">{{ $menu->stock }}</span>
                </td>
                <td class="px-5 py-3.5 text-center">
                    <form action="{{ route('admin.menu.toggle', $menu) }}" method="POST">
                        @csrf @method('PATCH')
                        <button type="submit" class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors
                            {{ $menu->is_available ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200' }}">
                            {{ $menu->is_available ? '✓ Tersedia' : '✗ Habis' }}
                        </button>
                    </form>
                </td>
                <td class="px-5 py-3.5">
                    <div class="flex items-center justify-end gap-2">
                        <button onclick="openEditModal({{ $menu->toJson() }})" class="text-blue-500 hover:text-blue-700 p-1.5 rounded-lg hover:bg-blue-50">
                            <i class="fa-solid fa-pen text-xs"></i>
                        </button>
                        <form action="{{ route('admin.menu.destroy', $menu) }}" method="POST" onsubmit="return confirm('Hapus menu ini?')">
                            @csrf @method('DELETE')
                            <button class="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50">
                                <i class="fa-solid fa-trash text-xs"></i>
                            </button>
                        </form>
                    </div>
                </td>
            </tr>
            @endforeach
        </tbody>
    </table>
    <div class="px-5 py-4 border-t border-gray-100">{{ $menus->links() }}</div>
</div>

<!-- Modal Tambah/Edit Menu -->
<div id="menuModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-screen overflow-y-auto">
        <h3 id="modalTitle" class="font-bold text-gray-900 text-lg mb-4">Tambah Menu</h3>
        <form id="menuForm" action="{{ route('admin.menu.store') }}" method="POST" enctype="multipart/form-data" class="space-y-4">
            @csrf
            <input type="hidden" id="menuMethod" name="_method" value="POST">
            <div>
                <label class="block text-sm text-gray-600 mb-1">Kategori</label>
                <select name="category_id" id="categorySelect" required class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
                    @foreach($categories as $cat)
                    <option value="{{ $cat->id }}">{{ $cat->icon }} {{ $cat->name }}</option>
                    @endforeach
                </select>
            </div>
            <div>
                <label class="block text-sm text-gray-600 mb-1">Nama Menu</label>
                <input type="text" name="name" id="menuName" required placeholder="Nama menu"
                       class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
            </div>
            <div>
                <label class="block text-sm text-gray-600 mb-1">Deskripsi</label>
                <textarea name="description" id="menuDesc" rows="2" placeholder="Deskripsi singkat"
                          class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400 resize-none"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Harga (Rp)</label>
                    <input type="number" name="price" id="menuPrice" required min="0" placeholder="15000"
                           class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
                </div>
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Stok</label>
                    <input type="number" name="stock" id="menuStock" value="50" min="0"
                           class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400">
                </div>
            </div>
            <div class="flex items-center gap-3">
                <input type="checkbox" name="is_available" id="menuAvail" value="1" checked class="w-4 h-4 text-orange-500 rounded">
                <label for="menuAvail" class="text-sm text-gray-600">Tersedia / Aktif</label>
            </div>
            <div>
                <label class="block text-sm text-gray-600 mb-1">Gambar (opsional)</label>
                <input type="file" name="image" accept="image/*" class="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:bg-orange-50 file:text-orange-600">
            </div>
            <div class="flex gap-3 pt-2">
                <button type="button" onclick="closeMenuModal()" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600">Batal</button>
                <button type="submit" class="flex-1 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium hover:bg-orange-600">Simpan</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
const storeUrl = '{{ route("admin.menu.store") }}';
function openAddModal() {
    document.getElementById('modalTitle').textContent = 'Tambah Menu';
    document.getElementById('menuForm').action = storeUrl;
    document.getElementById('menuMethod').value = 'POST';
    document.getElementById('menuName').value = '';
    document.getElementById('menuDesc').value = '';
    document.getElementById('menuPrice').value = '';
    document.getElementById('menuStock').value = '50';
    document.getElementById('menuAvail').checked = true;
    document.getElementById('menuModal').classList.remove('hidden');
}
function openEditModal(menu) {
    document.getElementById('modalTitle').textContent = 'Edit Menu';
    document.getElementById('menuForm').action = '/admin/menu/' + menu.id;
    document.getElementById('menuMethod').value = 'PUT';
    document.getElementById('categorySelect').value = menu.category_id;
    document.getElementById('menuName').value = menu.name;
    document.getElementById('menuDesc').value = menu.description || '';
    document.getElementById('menuPrice').value = menu.price;
    document.getElementById('menuStock').value = menu.stock;
    document.getElementById('menuAvail').checked = menu.is_available;
    document.getElementById('menuModal').classList.remove('hidden');
}
function closeMenuModal() {
    document.getElementById('menuModal').classList.add('hidden');
}
</script>
@endpush
