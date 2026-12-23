# Pembaruan ArtoKulo v15 (syarat: v14 sudah terpasang)

1. Apps Script: ganti `Database.gs`, `Router.gs`, `Code.gs`, `Akses.gs`, `Final.gs`.
2. Deploy > Manage deployments > pensil > New version. Tanpa migrasi.
3. GitHub: unggah isi folder `frontend/` dari zip ini (struktur folder tetap):
   `index.html`, `service-worker.js`, `js/list.js`, `js/final.js`, `js/modules/akses.js`, `js/modules/extra.js`.
4. Muat ulang situs dua kali.

Cek: Data diri dan Ganti password terbuka terpisah; tombol Simpan aktif setelah Ubah.
Ukur kecepatan: Apps Script > Executions (lama di server) dan DevTools > Network (lama total).
Catatan: perubahan role/izin yang diketik langsung di Spreadsheet baru berlaku setelah sekitar 2 menit.
