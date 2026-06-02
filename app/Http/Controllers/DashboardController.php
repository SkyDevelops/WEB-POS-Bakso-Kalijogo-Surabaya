<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Table;
use App\Models\Menu;
use App\Models\Expense;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $todayIncome = Order::whereDate('paid_at', today())
            ->where('payment_status', 'paid')->sum('total');

        $todayOrders = Order::whereDate('created_at', today())->count();

        $activeOrders = Order::whereNotIn('status', ['completed', 'cancelled'])
            ->whereDate('created_at', today())->count();

        $availableTables = Table::where('status', 'available')->count();
        $totalTables     = Table::count();

        $pendingOrders = Order::where('status', 'pending')
            ->with(['table', 'items.menu'])->orderBy('created_at')->get();

        $activeOrdersList = Order::whereIn('status', ['confirmed', 'preparing', 'ready'])
            ->with(['table', 'items.menu'])->orderBy('created_at')->get();

        $topMenusToday = \App\Models\OrderItem::whereHas('order', fn($q) =>
            $q->whereDate('created_at', today()))
            ->select('menu_id', DB::raw('SUM(quantity) as total_qty'))
            ->with('menu')->groupBy('menu_id')->orderByDesc('total_qty')->limit(5)->get();

        $weeklyIncome = Order::where('payment_status', 'paid')
            ->whereBetween('paid_at', [now()->subDays(6)->startOfDay(), now()->endOfDay()])
            ->select(DB::raw('DATE(paid_at) as date'), DB::raw('SUM(total) as total'))
            ->groupBy('date')->orderBy('date')->get()->keyBy('date');

        $weekLabels = [];
        $weekData   = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $weekLabels[] = now()->subDays($i)->format('d/m');
            $weekData[]   = (float)(isset($weeklyIncome[$date]) ? $weeklyIncome[$date]->total : 0);
        }

        return view('dashboard', compact(
            'todayIncome', 'todayOrders', 'activeOrders',
            'availableTables', 'totalTables',
            'pendingOrders', 'activeOrdersList',
            'topMenusToday', 'weekLabels', 'weekData'
        ));
    }
}
