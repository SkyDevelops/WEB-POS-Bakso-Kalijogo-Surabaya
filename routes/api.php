<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\Order;
use App\Models\Menu;

// API untuk status pesanan real-time (diakses oleh halaman menu pelanggan)
Route::get('/orders/{order}/status', function (Order $order) {
    return response()->json([
        'id'         => $order->id,
        'status'     => $order->status,
        'label'      => $order->status_label,
        'items'      => $order->items->map(fn($i) => [
            'name'   => $i->menu->name,
            'qty'    => $i->quantity,
            'status' => $i->status,
        ]),
    ]);
})->name('api.orders.status');

// API daftar menu aktif
Route::get('/menus', function () {
    return response()->json(
        Menu::with('category')->where('is_available', true)->get()
    );
})->name('api.menus');
