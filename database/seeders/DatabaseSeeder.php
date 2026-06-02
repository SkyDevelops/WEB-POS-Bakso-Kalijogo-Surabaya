<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Table;
use App\Models\Category;
use App\Models\Menu;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Users
        User::create([
            'name' => 'Admin',
            'email' => 'admin@baksopos.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Kasir 1',
            'email' => 'kasir@baksopos.com',
            'password' => Hash::make('password'),
            'role' => 'cashier',
        ]);

        User::create([
            'name' => 'Dapur',
            'email' => 'dapur@baksopos.com',
            'password' => Hash::make('password'),
            'role' => 'kitchen',
        ]);

        // Meja
        for ($i = 1; $i <= 10; $i++) {
            Table::create([
                'name' => 'Meja ' . $i,
                'qr_code' => 'TABLE-' . str_pad($i, 3, '0', STR_PAD_LEFT) . '-' . Str::random(6),
                'status' => 'available',
                'capacity' => ($i <= 6) ? 4 : 6,
            ]);
        }

        // Kategori
        $categories = [
            ['name' => 'Bakso', 'icon' => '🍲', 'sort_order' => 1],
            ['name' => 'Minuman', 'icon' => '🥤', 'sort_order' => 2],
            ['name' => 'Tambahan', 'icon' => '🍜', 'sort_order' => 3],
            ['name' => 'Snack', 'icon' => '🍟', 'sort_order' => 4],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        // Menu Bakso
        $baksoMenus = [
            ['name' => 'Bakso Biasa', 'price' => 15000, 'description' => 'Bakso sapi dengan kuah kaldu spesial'],
            ['name' => 'Bakso Urat', 'price' => 18000, 'description' => 'Bakso urat kenyal dengan kuah gurih'],
            ['name' => 'Bakso Telur', 'price' => 20000, 'description' => 'Bakso dengan isian telur puyuh'],
            ['name' => 'Bakso Jumbo', 'price' => 25000, 'description' => 'Bakso ukuran jumbo, kenyang maksimal'],
            ['name' => 'Bakso Mercon', 'price' => 22000, 'description' => 'Bakso pedas level 1-5'],
            ['name' => 'Bakso Campur', 'price' => 28000, 'description' => 'Mix bakso biasa, urat, dan telur'],
            ['name' => 'Bakso Malang', 'price' => 30000, 'description' => 'Paket lengkap khas Malang'],
        ];

        foreach ($baksoMenus as $menu) {
            Menu::create(array_merge($menu, ['category_id' => 1, 'stock' => 50]));
        }

        // Menu Minuman
        $minumanMenus = [
            ['name' => 'Es Teh Manis', 'price' => 5000, 'description' => 'Teh manis segar'],
            ['name' => 'Es Jeruk', 'price' => 8000, 'description' => 'Jeruk segar diperas'],
            ['name' => 'Teh Hangat', 'price' => 5000, 'description' => 'Teh hangat klasik'],
            ['name' => 'Air Mineral', 'price' => 4000, 'description' => 'Air mineral 600ml'],
            ['name' => 'Jus Alpukat', 'price' => 15000, 'description' => 'Jus alpukat segar'],
            ['name' => 'Es Cincau', 'price' => 7000, 'description' => 'Cincau hitam segar'],
        ];

        foreach ($minumanMenus as $menu) {
            Menu::create(array_merge($menu, ['category_id' => 2, 'stock' => 100]));
        }

        // Menu Tambahan
        $tambahanMenus = [
            ['name' => 'Mie Kuning', 'price' => 3000, 'description' => 'Tambahan mie kuning'],
            ['name' => 'Bihun', 'price' => 3000, 'description' => 'Tambahan bihun'],
            ['name' => 'Tahu', 'price' => 3000, 'description' => 'Tahu goreng'],
            ['name' => 'Pangsit Goreng', 'price' => 5000, 'description' => 'Pangsit goreng renyah'],
            ['name' => 'Pangsit Rebus', 'price' => 5000, 'description' => 'Pangsit rebus lembut'],
        ];

        foreach ($tambahanMenus as $menu) {
            Menu::create(array_merge($menu, ['category_id' => 3, 'stock' => 80]));
        }

        // Snack
        $snackMenus = [
            ['name' => 'Kerupuk', 'price' => 2000, 'description' => 'Kerupuk renyah'],
            ['name' => 'Gorengan', 'price' => 5000, 'description' => 'Paket gorengan (3pcs)'],
        ];

        foreach ($snackMenus as $menu) {
            Menu::create(array_merge($menu, ['category_id' => 4, 'stock' => 100]));
        }
    }
}
