# Pembaruan ArtoKulo v22 (syarat: v21 sudah terpasang)

## A. Apps Script
1. Ganti `Code.gs`.
2. Deploy > Manage deployments > pensil > Versi baru > Deploy. Tanpa migrasi.

## B. GitHub
Ganti: `index.html`, `service-worker.js`, `css/app.css`, `js/v21.js`, `js/modules/scan.js`,
dan tambahkan `js/v22.js`. Commit, tunggu 1-2 menit, lalu di ponsel tutup aplikasi dan buka dua kali.

## C. Perlu dilakukan sekali
Buat ulang PIN/pola di Lainnya > Kunci aplikasi (kunci lama hanya ada di perangkat dan tidak dipakai lagi).

## D. Uji
- Masuk dengan "Ingat saya", tutup aplikasi, buka lagi: diminta PIN/pola.
- Refresh atau minimize: tidak diminta.
- Keluar lalu masuk dengan password: tidak diminta.
- Buka di perangkat kedua: notifikasi yang sudah dibaca tetap terbaca.
- Smart Scan > Jepret struk: kamera ponsel terbuka, lalu ada animasi pemindaian.
