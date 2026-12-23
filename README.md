# ArtoKulo (Fase 1-2, versi awal)

1. Buat Google Spreadsheet privat > Ekstensi > Apps Script, tempel `backend/Code.gs`.
2. Project Settings > Script Properties: isi `PEPPER` (teks acak panjang, jangan diubah setelahnya) dan `ADMIN_PASSWORD` (min. 10 karakter).
3. Jalankan fungsi `setup` sekali. Akun awal: `superadmin`.
4. Deploy > New deployment > Web app; Execute as: Me; Access: Anyone.
5. Tempel URL `/exec` ke `frontend/config.js`, lalu unggah isi `frontend/` ke GitHub Pages.

Pembaruan: tempel ulang `Code.gs`, jalankan `migrasi2` sekali (instalasi baru: setelah `setup`), lalu Deploy > Manage deployments > New version. Unggah `index.html` dan `style.css`, pertahankan `config.js`.

Pembaruan v3: tempel ulang `Code.gs`, jalankan `migrasi3` sekali (izinkan akses Drive), Deploy > Manage deployments > New version (URL tetap). Unggah ketiga file `frontend/`.

Pembaruan v4: tempel ulang `Code.gs`, jalankan `migrasi4` sekali, Deploy New version, unggah ulang `frontend/`.

Pembaruan v5: tempel ulang `Code.gs`, Deploy New version (tanpa migrasi), unggah semua isi `frontend/` termasuk `ui.js`.

Pembaruan v6: di Apps Script buat file `Config.gs`, `Database.gs`, `Cache.gs`, `Response.gs`, `Router.gs`, ganti isi `Code.gs`, lalu Deploy New version. Unggah seluruh `frontend/` (termasuk folder `js`). Lihat `PERFORMA.md`.

Pembaruan v7: tambah `Fitur.gs`, ganti `Router.gs`, aktifkan Services > Drive API (v3), jalankan `migrasi7` (izinkan akses), Deploy New version, unggah seluruh `frontend/`.

## Belum ada
Kelola role/permission, edit dan reset password pengguna, branding/logo dan popup info, restore dari aplikasi (pulihkan manual dari salinan di Drive), grafik, histori beli/jual investasi.

Pembaruan v8: ganti `Fitur.gs`, Deploy New version, unggah seluruh `frontend/` (tanpa migrasi).

Pembaruan v11: tambah `Akses.gs`, ganti `Fitur.gs` dan `Router.gs`, aktifkan Services > Drive API, jalankan `perbarui` sekali, Deploy New version, unggah seluruh `frontend/`.

Pembaruan v12: tambah `Final.gs`, ganti `Akses.gs` dan `Code.gs`, jalankan `perbarui`, Deploy New version, unggah seluruh `frontend/`.

## Sudah ada
Hub menu, geser antar menu, notifikasi, menu profil,
Format ribuan, ubah rekening, tab per bagian, aset, kewajiban, piutang, tagihan, investasi,
Anggaran, tujuan dan tabungan, avatar, tema per pengguna,
Design system v1.0, ganti password, tambah/arsip kategori, ubah transaksi,
Login, Ingat saya, logout, pembatasan percobaan login, izin di backend, isolasi data per user_id, audit log dasar,
tambah pengguna, tambah rekening, pemasukan/pengeluaran/transfer, batalkan transaksi, saldo, ringkasan bulanan.

## Catatan keamanan
Hash password memakai PBKDF2 1000 iterasi + pepper, jauh di bawah rekomendasi (ratusan ribu iterasi).
Sebelum dipakai publik, ganti dengan bcrypt/Argon2 yang teruji.
