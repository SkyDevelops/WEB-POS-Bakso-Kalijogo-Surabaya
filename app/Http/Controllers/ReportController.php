<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Expense;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $month = $request->get('month', now()->format('Y-m'));
        [$year, $monthNum] = explode('-', $month);

        // Total pemasukan
        $totalIncome = Order::whereYear('paid_at', $year)
            ->whereMonth('paid_at', $monthNum)
            ->where('payment_status', 'paid')
            ->sum('total');

        // Total pengeluaran
        $totalExpense = Expense::whereYear('expense_date', $year)
            ->whereMonth('expense_date', $monthNum)
            ->sum('amount');

        $profit = $totalIncome - $totalExpense;

        // Pemasukan harian (untuk grafik)
        $dailyIncome = Order::whereYear('paid_at', $year)
            ->whereMonth('paid_at', $monthNum)
            ->where('payment_status', 'paid')
            ->select(DB::raw('DATE(paid_at) as date'), DB::raw('SUM(total) as total'), DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Pengeluaran harian
        $dailyExpense = Expense::whereYear('expense_date', $year)
            ->whereMonth('expense_date', $monthNum)
            ->select(DB::raw('DATE(expense_date) as date'), DB::raw('SUM(amount) as total'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Menu terlaris
        $topMenus = OrderItem::whereHas('order', function ($q) use ($year, $monthNum) {
            $q->whereYear('paid_at', $year)
              ->whereMonth('paid_at', $monthNum)
              ->where('payment_status', 'paid');
        })
        ->select('menu_id', DB::raw('SUM(quantity) as total_qty'), DB::raw('SUM(subtotal) as total_revenue'))
        ->with('menu')
        ->groupBy('menu_id')
        ->orderByDesc('total_qty')
        ->limit(5)
        ->get();

        // Rekap pengeluaran per kategori
        $expenseByCategory = Expense::whereYear('expense_date', $year)
            ->whereMonth('expense_date', $monthNum)
            ->select('category', DB::raw('SUM(amount) as total'))
            ->groupBy('category')
            ->get();

        // Rekap metode pembayaran
        $paymentMethods = Order::whereYear('paid_at', $year)
            ->whereMonth('paid_at', $monthNum)
            ->where('payment_status', 'paid')
            ->select('payment_method', DB::raw('COUNT(*) as count'), DB::raw('SUM(total) as total'))
            ->groupBy('payment_method')
            ->get();

        // Daftar pengeluaran bulan ini
        $expenses = Expense::whereYear('expense_date', $year)
            ->whereMonth('expense_date', $monthNum)
            ->with('user')
            ->orderByDesc('expense_date')
            ->get();

        // Daftar transaksi bulan ini
        $transactions = Order::whereYear('paid_at', $year)
            ->whereMonth('paid_at', $monthNum)
            ->where('payment_status', 'paid')
            ->with(['table', 'items.menu'])
            ->orderByDesc('paid_at')
            ->paginate(20);

        return view('reports.index', compact(
            'month', 'totalIncome', 'totalExpense', 'profit',
            'dailyIncome', 'dailyExpense', 'topMenus', 'expenseByCategory',
            'paymentMethods', 'expenses', 'transactions'
        ));
    }

    // Tambah pengeluaran
    public function storeExpense(Request $request)
    {
        $request->validate([
            'description'  => 'required|string|max:255',
            'category'     => 'required|in:bahan_baku,operasional,gaji,lainnya',
            'amount'       => 'required|numeric|min:0',
            'expense_date' => 'required|date',
            'notes'        => 'nullable|string',
            'receipt_image'=> 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $data = $request->except('receipt_image');
        $data['user_id'] = auth()->id();

        if ($request->hasFile('receipt_image')) {
            $data['receipt_image'] = $request->file('receipt_image')->store('receipts', 'public');
        }

        Expense::create($data);
        return redirect()->back()->with('success', 'Pengeluaran berhasil dicatat!');
    }

    // Hapus pengeluaran
    public function destroyExpense(Expense $expense)
    {
        $expense->delete();
        return redirect()->back()->with('success', 'Data pengeluaran dihapus!');
    }

    // Export rekap (JSON untuk chart)
    public function chartData(Request $request)
    {
        $month = $request->get('month', now()->format('Y-m'));
        [$year, $monthNum] = explode('-', $month);

        $daysInMonth = cal_days_in_month(CAL_GREGORIAN, $monthNum, $year);
        $labels = [];
        $incomeData = [];
        $expenseData = [];

        $dailyIncome = Order::whereYear('paid_at', $year)
            ->whereMonth('paid_at', $monthNum)
            ->where('payment_status', 'paid')
            ->select(DB::raw('DAY(paid_at) as day'), DB::raw('SUM(total) as total'))
            ->groupBy('day')
            ->pluck('total', 'day');

        $dailyExpense = Expense::whereYear('expense_date', $year)
            ->whereMonth('expense_date', $monthNum)
            ->select(DB::raw('DAY(expense_date) as day'), DB::raw('SUM(amount) as total'))
            ->groupBy('day')
            ->pluck('total', 'day');

        for ($day = 1; $day <= $daysInMonth; $day++) {
            $labels[]      = $day;
            $incomeData[]  = (float)($dailyIncome[$day] ?? 0);
            $expenseData[] = (float)($dailyExpense[$day] ?? 0);
        }

        return response()->json(compact('labels', 'incomeData', 'expenseData'));
    }
}
