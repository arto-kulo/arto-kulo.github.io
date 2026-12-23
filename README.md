# Pembaruan ArtoKulo v14 (syarat: v13 sudah terpasang)

## A. Apps Script (kerjakan dulu)
1. Ganti isi `Router.gs` dan `Akses.gs` dengan file di folder `backend/`.
2. Deploy > Manage deployments > ikon pensil > Version: New version > Deploy.
   Tidak perlu menjalankan fungsi migrasi.

## B. GitHub (arto-kulo.github.io)
Unggah isi folder `frontend/` (struktur folder tetap), lalu Commit:
`index.html`, `ui.js`, `service-worker.js`, `css/app.css`, `js/api.js`, `js/final.js`, `js/modules/akses.js`, `js/tour.js` (baru).

## C. Cek (muat ulang dua kali)
- Login: tombol Masuk berputar, isian tidak hilang, tombol WhatsApp ada di kanan bawah.
- Tur muncul saat pertama masuk; bisa Lewati. Ulangi lewat menu akun.
- Lainnya > Hak akses: kartu Pengguna, Role & izin, Audit log; tombol + untuk tambah role.

Catatan: nomor WhatsApp dan gambar Help Desk kini bisa dilihat tanpa login.
