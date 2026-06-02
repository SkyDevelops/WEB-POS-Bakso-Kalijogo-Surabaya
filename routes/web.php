<?php

use App\Http\Controllers\MenuController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\TableController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Auth;

/*
|--------------------------------------------------------------------------
| Publik — Akses pelanggan via QR Code (tanpa login)
|--------------------------------------------------------------------------
*/
Route::get('/menu/{qrCode}', [MenuController::class, 'index'])->name('menu.index');
Route::post('/orders/customer', [OrderController::class, 'customerStore'])->name('orders.customer.store');
Route::post('/orders/{order}/add-items', [OrderController::class, 'addItems'])->name('orders.add-items');
Route::get('/orders/{order}/live-status', function (\App\Models\Order $order) {
    return response()->json([
        'status'       => $order->status,
        'status_label' => $order->status_label,
        'items'        => $order->items->map(fn($i) => ['name' => $i->menu->name, 'qty' => $i->quantity, 'status' => $i->status]),
    ]);
})->name('orders.live-status');

/*
|--------------------------------------------------------------------------
| Auth
|--------------------------------------------------------------------------
*/
Auth::routes(['register' => false, 'reset' => false]);

/*
|--------------------------------------------------------------------------
| Staff — Wajib Login
|--------------------------------------------------------------------------
*/
Route::middleware(['auth'])->group(function () {

    // Dashboard
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // ── Pesanan (Dapur & Staff) ──────────────────────────
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{order}', [OrderController::class, 'show'])->name('orders.show');
    Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.update-status');
    Route::patch('/order-items/{item}/status', [OrderController::class, 'updateItemStatus'])->name('order-items.update-status');

    // ── Kasir ────────────────────────────────────────────
    Route::get('/cashier', [OrderController::class, 'cashier'])->name('cashier.index');
    Route::post('/orders/{order}/payment', [OrderController::class, 'processPayment'])->name('orders.payment');

    // ── Menu ─────────────────────────────────────────────
    Route::get('/admin/menu', [MenuController::class, 'adminIndex'])->name('admin.menu');
    Route::post('/admin/menu', [MenuController::class, 'store'])->name('admin.menu.store');
    Route::put('/admin/menu/{menu}', [MenuController::class, 'update'])->name('admin.menu.update');
    Route::delete('/admin/menu/{menu}', [MenuController::class, 'destroy'])->name('admin.menu.destroy');
    Route::patch('/admin/menu/{menu}/toggle', [MenuController::class, 'toggleAvailability'])->name('admin.menu.toggle');

    // ── Meja & QR ────────────────────────────────────────
    Route::get('/tables', [TableController::class, 'index'])->name('tables.index');
    Route::post('/tables', [TableController::class, 'store'])->name('tables.store');
    Route::put('/tables/{table}', [TableController::class, 'update'])->name('tables.update');
    Route::delete('/tables/{table}', [TableController::class, 'destroy'])->name('tables.destroy');
    Route::post('/tables/{table}/regenerate-qr', [TableController::class, 'regenerateQr'])->name('tables.regenerate-qr');
    Route::get('/tables/{table}/qr', [TableController::class, 'showQr'])->name('tables.qr');

    // ── Laporan Keuangan ─────────────────────────────────
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    Route::post('/reports/expenses', [ReportController::class, 'storeExpense'])->name('reports.expenses.store');
    Route::delete('/reports/expenses/{expense}', [ReportController::class, 'destroyExpense'])->name('reports.expenses.destroy');
    Route::get('/reports/chart-data', [ReportController::class, 'chartData'])->name('reports.chart-data');
});
