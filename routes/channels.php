<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('orders', function ($user) {
    return $user !== null;
});

Broadcast::channel('table.{tableId}', function ($user, $tableId) {
    return true; // Public channel untuk pelanggan
});
