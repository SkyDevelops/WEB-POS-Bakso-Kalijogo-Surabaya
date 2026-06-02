<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    protected $fillable = ['description', 'category', 'amount', 'expense_date', 'receipt_image', 'notes', 'user_id'];

    protected $casts = ['expense_date' => 'date', 'amount' => 'decimal:2'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getCategoryLabelAttribute(): string
    {
        return match($this->category) {
            'bahan_baku'  => 'Bahan Baku',
            'operasional' => 'Operasional',
            'gaji'        => 'Gaji Karyawan',
            'lainnya'     => 'Lainnya',
            default       => $this->category,
        };
    }
}
