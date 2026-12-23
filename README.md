# Pembaruan ArtoKulo v13

Syarat: v12 sudah terpasang (termasuk `perbarui` di Apps Script). Backend TIDAK berubah, tidak perlu Deploy ulang.

## File yang diganti di repositori arto-kulo.github.io
| File di zip | Aksi |
|---|---|
| `index.html` | ganti |
| `service-worker.js` | ganti |
| `css/app.css` | ganti |
| `js/modules/akses.js` | ganti |
| `js/overview.js` | file baru |

## Langkah
1. Ekstrak zip di komputer.
2. Buka repositori di GitHub > Add file > Upload files.
3. Seret `index.html`, `service-worker.js`, folder `css`, dan folder `js` sekaligus (struktur folder harus tetap).
4. Klik Commit changes, tunggu 1-2 menit.
5. Buka situs, muat ulang dua kali (cache service worker).

## Cek hasil
- Beranda: tombol Overview di samping ikon mata; navbar Beranda sudah aktif.
- Overview: pilih bulan dan Masuk/Keluar/Transfer, lalu ketuk "Lihat detail arus kas".
- Lainnya > Sistem dan Hak akses: tampil sebagai kartu ikon.

## Pesan di Console
- "Could not establish connection" dan "message channel closed": berasal dari ekstensi browser, bukan ArtoKulo. Cek di jendela Incognito tanpa ekstensi.
- "Banner not shown ... preventDefault()": informasi normal karena ajakan pasang memakai kartu sendiri.
