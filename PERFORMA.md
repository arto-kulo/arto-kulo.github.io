# Strategi performa (Tahap 1)

- **app.bootstrap**: satu request berisi profil, tema, rekening, kategori, 30 transaksi, ringkasan bulan, anggaran, tujuan, dan data aset dkk.
- **CacheService**: key `boot_<user_id>_<hash izin>`, TTL 300 detik, dihapus setiap mutasi user. Edit langsung di Spreadsheet baru terlihat setelah TTL.
- **Anti-duplikasi**: tabel `Idempotency_Keys` (user_id, idem_key, record_id, created_at). Versi data memakai `updated_at`.
- **Frontend**: snapshot tampil dulu lalu disinkronkan; timeout 20 detik; retry 2x hanya untuk baca; draf form transaksi.

## Uji di Chrome DevTools
1. Muat sekali online, pastikan Application > Service Workers aktif.
2. Network "Slow 3G", refresh: data lama tampil dulu, lalu tersinkron.
3. "Offline", refresh: aplikasi terbuka dengan data terakhir; ikon Offline.
4. Offline, simpan transaksi: muncul gagal, isian tetap ada. Online, simpan lagi: tercatat satu kali.
5. Tekan simpan berulang cepat: hanya satu baris di Transactions.
6. Logout: `ak-snap` hilang dari Storage.
