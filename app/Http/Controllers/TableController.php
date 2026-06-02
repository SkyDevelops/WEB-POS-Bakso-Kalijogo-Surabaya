<?php

namespace App\Http\Controllers;

use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TableController extends Controller
{
    public function index()
    {
        $tables = Table::with('activeOrder')->orderBy('name')->get();
        return view('tables.index', compact('tables'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:50',
            'capacity' => 'required|integer|min:1|max:20',
        ]);

        Table::create([
            'name'     => $request->name,
            'capacity' => $request->capacity,
            'qr_code'  => 'TABLE-' . strtoupper(Str::random(8)),
            'status'   => 'available',
        ]);

        return redirect()->back()->with('success', 'Meja berhasil ditambahkan!');
    }

    public function update(Request $request, Table $table)
    {
        $request->validate([
            'name'     => 'required|string|max:50',
            'capacity' => 'required|integer|min:1',
            'status'   => 'required|in:available,occupied,reserved',
        ]);

        $table->update($request->only('name', 'capacity', 'status'));
        return redirect()->back()->with('success', 'Meja berhasil diperbarui!');
    }

    public function destroy(Table $table)
    {
        $table->delete();
        return redirect()->back()->with('success', 'Meja berhasil dihapus!');
    }

    public function regenerateQr(Table $table)
    {
        $table->update(['qr_code' => 'TABLE-' . strtoupper(Str::random(8))]);
        return redirect()->back()->with('success', 'QR Code berhasil diperbarui!');
    }

    public function showQr(Table $table)
    {
        return view('tables.qr', compact('table'));
    }
}
