<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login — BaksoPOS</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gradient-to-br from-orange-50 to-amber-50 min-h-screen flex items-center justify-center p-4">
    <div class="w-full max-w-sm">
        <!-- Logo -->
        <div class="text-center mb-8">
            <div class="w-20 h-20 bg-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <span class="text-4xl">🍲</span>
            </div>
            <h1 class="text-2xl font-bold text-gray-900">BaksoPOS</h1>
            <p class="text-gray-500 text-sm mt-1">Sistem Kasir Digital Bakso</p>
        </div>

        <!-- Login Card -->
        <div class="bg-white rounded-3xl shadow-xl p-8">
            <h2 class="font-bold text-gray-900 text-xl mb-6">Masuk ke Sistem</h2>

            @if($errors->any())
            <div class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                {{ $errors->first() }}
            </div>
            @endif

            <form method="POST" action="{{ route('login') }}" class="space-y-4">
                @csrf
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                    <input type="email" name="email" value="{{ old('email') }}" required autofocus
                           placeholder="admin@baksopos.com"
                           class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                    <input type="password" name="password" required placeholder="••••••••"
                           class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all">
                </div>
                <div class="flex items-center">
                    <input type="checkbox" name="remember" id="remember" class="w-4 h-4 text-orange-500 rounded border-gray-300">
                    <label for="remember" class="ml-2 text-sm text-gray-600">Ingat saya</label>
                </div>
                <button type="submit" class="w-full bg-orange-500 hover:bg-orange-600 text-white py-3.5 rounded-xl font-semibold text-sm transition-colors shadow-sm">
                    Masuk
                </button>
            </form>

            <!-- Default credentials hint -->
            <div class="mt-6 p-4 bg-gray-50 rounded-xl">
                <p class="text-xs text-gray-500 font-medium mb-2">Akun Default:</p>
                <div class="space-y-1 text-xs text-gray-400">
                    <p>Admin: admin@baksopos.com / password</p>
                    <p>Kasir: kasir@baksopos.com / password</p>
                    <p>Dapur: dapur@baksopos.com / password</p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
