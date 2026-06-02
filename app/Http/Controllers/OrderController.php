<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Menu;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class OrderController extends Controller
{
    // Pelanggan: Lihat pesanan dari meja
    public function customerIndex(Request $request, $qrCode)
    {
        $table = Table::where('qr_code', $qrCode)->firstOrFail();
        $activeOrder = Order::where('table_id', $table->id)
            ->whereNotIn('status', ['completed', 'cancelled'])
            ->with('items.menu')
            ->first();

        return view('orders.customer', compact('table', 'activeOrder'));
    }

    // Pelanggan: Submit pesanan baru
    public function customerStore(Request $request)
    {
        $request->validate([
            'table_id'         => 'required|exists:tables,id',
            'items'            => 'required|array|min:1',
            'items.*.menu_id'  => 'required|exists:menus,id',
            'items.*.quantity' => 'required|integer|min:1',
            'customer_name'    => 'nullable|string|max:100',
            'notes'            => 'nullable|string|max:500',
        ]);

        DB::transaction(function () use ($request) {
            $order = Order::create([
                'table_id'      => $request->table_id,
                'type'          => 'dine_in',
                'status'        => 'pending',
                'customer_name' => $request->customer_name,
                'notes'         => $request->notes,
            ]);

            foreach ($request->items as $item) {
                $menu = Menu::findOrFail($item['menu_id']);
                OrderItem::create([
                    'order_id' => $order->id,
                    'menu_id'  => $menu->id,
                    'quantity' => $item['quantity'],
                    'price'    => $menu->price,
                    'subtotal' => $menu->price * $item['quantity'],
                    'notes'    => $item['notes'] ?? null,
                ]);
            }

            $order->calculateTotals();

            // Update status meja
            Table::where('id', $request->table_id)->update(['status' => 'occupied']);

            // Broadcast event realtime
            event(new \App\Events\OrderCreated($order->load('items.menu', 'table')));
        });

        return response()->json(['message' => 'Pesanan berhasil dikirim!', 'success' => true]);
    }

    // Pelanggan: Tambah item ke pesanan yang sudah ada
    public function addItems(Request $request, Order $order)
    {
        $request->validate([
            'items'            => 'required|array|min:1',
            'items.*.menu_id'  => 'required|exists:menus,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        abort_if(in_array($order->status, ['completed', 'cancelled']), 403, 'Pesanan tidak bisa diubah');

        DB::transaction(function () use ($request, $order) {
            foreach ($request->items as $item) {
                $menu = Menu::findOrFail($item['menu_id']);
                $existing = $order->items()->where('menu_id', $menu->id)->first();

                if ($existing) {
                    $existing->quantity += $item['quantity'];
                    $existing->subtotal = $existing->price * $existing->quantity;
                    $existing->save();
                } else {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'menu_id'  => $menu->id,
                        'quantity' => $item['quantity'],
                        'price'    => $menu->price,
                        'subtotal' => $menu->price * $item['quantity'],
                        'notes'    => $item['notes'] ?? null,
                    ]);
                }
            }

            $order->calculateTotals();
            event(new \App\Events\OrderUpdated($order->load('items.menu', 'table')));
        });

        return response()->json(['message' => 'Item berhasil ditambahkan!', 'success' => true]);
    }

    // Staff: Daftar semua pesanan aktif (Realtime Dashboard)
    public function index(Request $request)
    {
        $status = $request->get('status', 'all');
        $query = Order::with(['table', 'items.menu'])->orderBy('created_at', 'desc');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        if ($request->ajax()) {
            $orders = $query->whereDate('created_at', today())->get();
            return response()->json($orders);
        }

        $orders = $query->whereDate('created_at', today())->paginate(15);
        return view('orders.index', compact('orders', 'status'));
    }

    // Staff: Update status pesanan
    public function updateStatus(Request $request, Order $order)
    {
        $request->validate(['status' => 'required|in:confirmed,preparing,ready,served,completed,cancelled']);

        $order->update(['status' => $request->status]);

        if ($request->status === 'completed' || $request->status === 'cancelled') {
            // Cek apakah meja punya pesanan aktif lain
            $hasActiveOrder = Order::where('table_id', $order->table_id)
                ->whereNotIn('status', ['completed', 'cancelled'])
                ->where('id', '!=', $order->id)
                ->exists();

            if (!$hasActiveOrder) {
                Table::where('id', $order->table_id)->update(['status' => 'available']);
            }
        }

        event(new \App\Events\OrderUpdated($order->load('items.menu', 'table')));

        return response()->json(['message' => 'Status pesanan diperbarui', 'order' => $order]);
    }

    // Staff: Update status item
    public function updateItemStatus(Request $request, OrderItem $item)
    {
        $request->validate(['status' => 'required|in:pending,preparing,ready,served']);
        $item->update(['status' => $request->status]);

        event(new \App\Events\OrderUpdated($item->order->load('items.menu', 'table')));

        return response()->json(['message' => 'Status item diperbarui']);
    }

    // Kasir: Proses pembayaran
    public function processPayment(Request $request, Order $order)
    {
        $request->validate([
            'payment_method' => 'required|in:cash,transfer,qris',
            'paid_amount'    => 'required|numeric|min:0',
        ]);

        abort_if($order->payment_status === 'paid', 400, 'Pesanan sudah dibayar');
        abort_if($request->paid_amount < $order->total, 400, 'Jumlah bayar kurang');

        $order->update([
            'payment_status' => 'paid',
            'payment_method' => $request->payment_method,
            'paid_amount'    => $request->paid_amount,
            'change_amount'  => $request->paid_amount - $order->total,
            'status'         => 'completed',
            'paid_at'        => now(),
            'user_id'        => Auth::id(),
        ]);

        Table::where('id', $order->table_id)->update(['status' => 'available']);
        event(new \App\Events\OrderUpdated($order->load('items.menu', 'table')));

        return response()->json([
            'message'       => 'Pembayaran berhasil',
            'change_amount' => $order->change_amount,
            'order'         => $order,
        ]);
    }

    // Kasir: Show kasir
    public function cashier()
    {
        $tables = Table::with('activeOrder')->get();
        return view('cashier.index', compact('tables'));
    }

    // Detail pesanan
    public function show(Order $order)
    {
        $order->load('items.menu', 'table', 'cashier');
        return view('orders.show', compact('order'));
    }
}
