<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>QR Code {{ $table->name }}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js"></script>
    <style>@media print { .no-print { display: none!important; } }</style>
</head>
<body class="bg-gray-100 min-h-screen flex items-center justify-center p-8">
    <div class="bg-white rounded-3xl p-8 shadow-xl text-center max-w-xs w-full print:shadow-none">
        <div class="text-4xl mb-2">🍲</div>
        <h1 class="font-bold text-gray-900 text-xl">Bakso Spesial</h1>
        <p class="text-gray-500 text-sm mb-6">Scan QR untuk pesan</p>

        <div class="flex justify-center mb-4">
            <canvas id="qrCanvas" class="rounded-xl"></canvas>
        </div>

        <div class="bg-orange-50 border border-orange-100 rounded-2xl p-4 mb-4">
            <h2 class="font-bold text-gray-900 text-2xl">{{ $table->name }}</h2>
            <p class="text-xs text-gray-400 mt-1">Kapasitas {{ $table->capacity }} orang</p>
        </div>

        <p class="text-xs text-gray-400 leading-relaxed">Scan QR code di atas untuk melihat menu dan memesan langsung dari meja ini</p>

        <div class="no-print flex gap-2 mt-6">
            <button onclick="window.print()" class="flex-1 bg-orange-500 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-orange-600">
                🖨️ Cetak
            </button>
            <a href="{{ route('tables.index') }}" class="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 text-center">
                Kembali
            </a>
        </div>
    </div>

    <script>
        const url = '{{ route("menu.index", $table->qr_code) }}';
        QRCode.toCanvas(document.getElementById('qrCanvas'), url, {
            width: 200, margin: 2,
            color: { dark: '#1f2937', light: '#ffffff' }
        });
    </script>
</body>
</html>
