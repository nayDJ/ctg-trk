<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #0f5c5e; color: white; padding: 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 20px; }
        .content { padding: 20px; background: #f9f9f9; }
        .ticket-box { background: white; border: 2px solid #0f5c5e; padding: 15px; text-align: center; margin: 15px 0; border-radius: 8px; }
        .ticket { font-size: 24px; font-weight: bold; color: #0f5c5e; }
        .code { font-size: 16px; color: #666; margin-top: 5px; }
        .detail { margin: 10px 0; }
        .detail strong { color: #0f5c5e; }
        .footer { text-align: center; padding: 15px; font-size: 12px; color: #999; }
        .btn { display: inline-block; background: #0f5c5e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Kecamatan Tarakan Tengah</h1>
        </div>
        <div class="content">
            <p>Halo <strong>{{ $complaint->name }}</strong>,</p>

            <p>Pengaduan Anda telah kami terima dengan detail sebagai berikut:</p>

            <div class="ticket-box">
                <div class="ticket">{{ $complaint->ticket }}</div>
                <div class="code">Kode Lacak: {{ $complaint->tracking_code }}</div>
            </div>

            <div class="detail"><strong>Judul:</strong> {{ $complaint->title }}</div>
            <div class="detail"><strong>Kategori:</strong> {{ $complaint->category->name }}</div>
            <div class="detail"><strong>Status:</strong> Diterima</div>

            @if($complaint->location)
            <div class="detail"><strong>Lokasi:</strong> {{ $complaint->location }}</div>
            @endif

            <p>Untuk mengecek status pengaduan, kunjungi halaman berikut:</p>

            <p style="text-align: center;">
                <a href="{{ url('/pengaduan/cek') }}" class="btn">Cek Status Pengaduan</a>
            </p>

            <p>Terima kasih telah melaporkan kepada kami.</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Pemerintah Kecamatan Tarakan Tengah</p>
        </div>
    </div>
</body>
</html>
