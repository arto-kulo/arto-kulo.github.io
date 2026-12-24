# Pembaruan ArtoKulo v21 (syarat: v20 sudah terpasang)

## A. Apps Script
1. Ganti `Code.gs` dan `Fitur.gs`.
2. Deploy > Manage deployments > pensil > Versi baru > Deploy. Tanpa migrasi.

## B. GitHub
Ganti: `index.html`, `ui.js`, `service-worker.js`, `css/app.css`, `js/list.js`, `js/modules/scan.js`,
dan tambahkan `js/v21.js`. Commit, tunggu 1-2 menit, lalu di ponsel tutup aplikasi dan buka dua kali.

## C. Uji
- Lonceng: ada angka merah; ketuk notifikasi membuka formnya; Tandai semua dibaca.
- Smart Scan > Jepret struk: izinkan kamera; hasil langsung masuk form tanpa popup.
- Lainnya > Kunci aplikasi: aktifkan PIN atau pola, tutup aplikasi, buka lagi.
- Beranda: ketuk ikon di samping tanggal untuk melihat total hari itu.
- Tutup Help Desk: lingkaran sorot pas di foto profil.

## Catatan kunci aplikasi
- Berlaku per perangkat. Ini pengunci layar, bukan pengganti password akun.
- Lupa PIN/pola, atau salah 5 kali: otomatis keluar, lalu masuk dengan password.
