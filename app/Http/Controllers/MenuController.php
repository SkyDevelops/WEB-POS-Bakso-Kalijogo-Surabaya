<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Menu;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MenuController extends Controller
{
    // Halaman menu untuk pelanggan (akses via QR)
    public function index(Request $request, $qrCode = null)
    {
        $table = null;
        if ($qrCode) {
            $table = Table::where('qr_code', $qrCode)->firstOrFail();
        }

        $categories = Category::with(['availableMenus'])->orderBy('sort_order')->get();
        $activeOrder = null;

        if ($table) {
            $activeOrder = \App\Models\Order::where('table_id', $table->id)
                ->whereNotIn('status', ['completed', 'cancelled'])
                ->with('items.menu')
                ->first();
        }

        return view('menu.index', compact('categories', 'table', 'activeOrder'));
    }

    // Admin: Daftar menu
    public function adminIndex()
    {
        $menus = Menu::with('category')->orderBy('category_id')->paginate(20);
        $categories = Category::all();
        return view('menu.admin', compact('menus', 'categories'));
    }

    // Admin: Tambah menu
    public function store(Request $request)
    {
        $request->validate([
            'category_id'  => 'required|exists:categories,id',
            'name'         => 'required|string|max:100',
            'description'  => 'nullable|string',
            'price'        => 'required|numeric|min:0',
            'stock'        => 'required|integer|min:0',
            'is_available' => 'boolean',
            'image'        => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $data = $request->except('image');
        $data['is_available'] = $request->boolean('is_available', true);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('menus', 'public');
        }

        Menu::create($data);
        return redirect()->route('admin.menu')->with('success', 'Menu berhasil ditambahkan!');
    }

    // Admin: Update menu
    public function update(Request $request, Menu $menu)
    {
        $request->validate([
            'category_id'  => 'required|exists:categories,id',
            'name'         => 'required|string|max:100',
            'price'        => 'required|numeric|min:0',
            'stock'        => 'required|integer|min:0',
            'is_available' => 'boolean',
            'image'        => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $data = $request->except('image');
        $data['is_available'] = $request->boolean('is_available', false);

        if ($request->hasFile('image')) {
            if ($menu->image) Storage::disk('public')->delete($menu->image);
            $data['image'] = $request->file('image')->store('menus', 'public');
        }

        $menu->update($data);
        return redirect()->route('admin.menu')->with('success', 'Menu berhasil diperbarui!');
    }

    // Admin: Hapus menu
    public function destroy(Menu $menu)
    {
        if ($menu->image) Storage::disk('public')->delete($menu->image);
        $menu->delete();
        return redirect()->route('admin.menu')->with('success', 'Menu berhasil dihapus!');
    }

    // Toggle ketersediaan menu
    public function toggleAvailability(Menu $menu)
    {
        $menu->update(['is_available' => !$menu->is_available]);
        return response()->json(['is_available' => $menu->is_available]);
    }
}
