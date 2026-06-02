<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Table extends Model
{
    protected $fillable = ['name', 'qr_code', 'status', 'capacity'];

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function activeOrder()
    {
        return $this->hasOne(Order::class)->whereNotIn('status', ['completed', 'cancelled']);
    }

    public function isAvailable(): bool
    {
        return $this->status === 'available';
    }

    public function getQrUrlAttribute(): string
    {
        return route('menu.index', ['table' => $this->qr_code]);
    }
}
