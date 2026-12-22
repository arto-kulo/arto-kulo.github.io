# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## ArtoKulo — Personal Finance Management System

- **Versi:** 1.0
- **Tanggal:** 22 Desember 2026
- **Status:** Rancangan kebutuhan produk

---

## 1. Ringkasan Produk

### 1.1 Nama Produk
**ArtoKulo**

### 1.2 Konsep Produk
ArtoKulo adalah aplikasi pengelolaan keuangan pribadi berbasis web yang membantu pengguna mencatat, mengelola, memantau, dan memahami kondisi keuangan dalam satu sistem terintegrasi.

Aplikasi menyediakan pengelolaan pemasukan, pengeluaran, transfer, tabungan, rekening, aset, kewajiban, piutang, anggaran, tujuan keuangan, tagihan, dan investasi.

ArtoKulo juga memiliki fitur **Smart Scan** untuk membantu membaca informasi dari dokumen keuangan melalui foto atau unggahan gambar.

### 1.3 Tagline
> *"Lihat uangmu lebih jelas, kelola keuanganmu lebih bijak."*

### 1.4 Tujuan Produk
1. Memudahkan pencatatan transaksi keuangan sehari-hari.
2. Menyediakan informasi saldo seluruh rekening dalam satu dashboard.
3. Membantu pengguna memahami arus kas dan kekayaan bersih.
4. Membantu pengguna merencanakan anggaran dan tujuan keuangan.
5. Mengurangi pencatatan manual melalui Smart Scan.
6. Menyediakan laporan keuangan yang mudah dipahami.
7. Menyediakan sistem multi-user dengan pemisahan data yang ketat.
8. Menyediakan pengelolaan pengguna, role, dan hak akses oleh Super Admin.

### 1.5 Batasan Produk
ArtoKulo bukan:
- Aplikasi pinjaman atau pemberi kredit.
- Penasihat investasi.
- Platform yang menjanjikan keuntungan investasi.
- Sistem perbankan atau payment gateway.

Semua keputusan keuangan tetap menjadi tanggung jawab pengguna.

---

## 2. Target Pengguna dan Hak Akses

### 2.1 Jenis Pengguna
Sistem menggunakan **Role-Based Access Control (RBAC)**. Super Admin dapat membuat role sendiri dan menentukan hak akses masing-masing role.

Contoh role bawaan:
- Super Admin
- Admin
- Finance Admin
- Auditor
- User

Nama role dan hak aksesnya dapat diubah atau ditambah oleh Super Admin.

### 2.2 Manajemen Role
Super Admin dapat:
- Membuat role baru.
- Mengubah nama dan deskripsi role.
- Menghapus role yang tidak digunakan.
- Mengaktifkan atau menonaktifkan role.
- Menentukan hak akses setiap modul.
- Menentukan hak akses setiap tindakan.
- Menetapkan role kepada pengguna.
- Melihat daftar pengguna berdasarkan role.

### 2.3 Hak Akses
Hak akses dikelola berdasarkan modul dan tindakan.

Tindakan yang dapat diatur:
- **View:** melihat data.
- **Create:** menambahkan data.
- **Edit:** mengubah data.
- **Delete:** menghapus data.
- **Export:** mengekspor data.
- **Manage:** mengelola konfigurasi modul.

**Contoh matriks hak akses:**

| Modul | Super Admin | Admin | Finance Admin | Auditor | User |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Dashboard | Semua | Sesuai izin | Sesuai izin | Lihat | Data sendiri |
| Transaksi | Semua | Sesuai izin | Sesuai izin | Lihat | Data sendiri |
| Rekening | Semua | Sesuai izin | Sesuai izin | Lihat | Data sendiri |
| Kategori | Semua | Sesuai izin | Sesuai izin | Lihat | Sesuai izin |
| Laporan | Semua | Sesuai izin | Sesuai izin | Lihat | Data sendiri |
| Manajemen pengguna | Semua | Sesuai izin | Tidak default | Tidak default | Tidak |
| Manajemen role | Semua | Tidak default | Tidak default | Tidak | Tidak |
| Pengaturan sistem | Semua | Sesuai izin | Tidak default | Tidak | Tidak |
| Audit log | Semua | Sesuai izin | Sesuai izin | Lihat | Tidak |

*Matriks di atas merupakan contoh konfigurasi awal. Hak akses aktual ditentukan melalui pengaturan Super Admin.*

### 2.4 Pemisahan Data
- Setiap data pengguna wajib memiliki `user_id`.
- Pengguna hanya dapat mengakses data miliknya sendiri, kecuali role tertentu yang memang memiliki izin dan cakupan akses lintas pengguna.
- Pemeriksaan hak akses wajib dilakukan di backend, bukan hanya dengan menyembunyikan menu di frontend.

---

## 3. Arsitektur dan Teknologi

### 3.1 Teknologi

| Komponen | Teknologi |
| :--- | :--- |
| Frontend | HTML, CSS, JavaScript |
| Hosting frontend | GitHub Pages |
| Backend | Google Apps Script |
| Database | Google Spreadsheet |
| Penyimpanan gambar | Google Drive |
| Backup | Google Drive khusus pengelola ArtoKulo |
| Aplikasi | Progressive Web App (PWA) |
| Autentikasi | Username dan password |

### 3.2 Arsitektur Sistem
Frontend di-host melalui GitHub Pages dan berkomunikasi dengan backend Google Apps Script.

Google Apps Script menangani:
- Autentikasi dan otorisasi.
- Pengolahan transaksi.
- Penghitungan saldo.
- Pengelolaan data.
- Smart Scan dan pemrosesan hasil OCR.
- Penyimpanan file ke Google Drive.
- Backup dan pemulihan data.
- Audit log.

Google Spreadsheet digunakan sebagai database terpusat. Semua tabel yang berisi data pengguna harus memiliki identitas pengguna yang jelas.

### 3.3 Sinkronisasi
- Data pengguna tersimpan di server.
- Pengguna dapat mengakses data dari beberapa perangkat.
- Perubahan data disinkronkan melalui backend.
- Sistem harus menghindari perubahan data yang saling menimpa ketika pengguna membuka aplikasi di dua perangkat.
- Data penting menggunakan mekanisme validasi versi atau waktu perubahan.

### 3.4 PWA
Fitur PWA:
- Dapat di-install di perangkat.
- Ikon aplikasi.
- Tampilan menyerupai aplikasi mobile.
- Responsive pada laptop, tablet, dan ponsel.
- Dukungan cache untuk aset statis.
- Indikator koneksi dan status sinkronisasi.

> *Catatan: Pencatatan transaksi dan perubahan data penting memerlukan koneksi ke backend. Cache offline tidak boleh dianggap sebagai bukti bahwa transaksi sudah tersimpan di server.*

---

## 4. Autentikasi dan Manajemen Akun

### 4.1 Login
Form login:
- Username.
- Password.
- Remember Me.
- Tombol Login.
- Tautan Lupa Password.

### 4.2 Remember Me
Pengguna dapat memilih agar sesi login tetap aktif pada perangkat yang digunakan.

Ketentuan:
- Menggunakan token sesi acak yang aman.
- Token tidak menyimpan password.
- Pengguna dapat keluar dari perangkat.
- Sesi dapat kedaluwarsa berdasarkan kebijakan keamanan.
- Super Admin dapat mencabut sesi pengguna.

### 4.3 Pemulihan Password
Terdapat tiga mekanisme:

**A. Ganti password**
- Pengguna yang masih login membuka menu Profil.
- Memasukkan password lama.
- Memasukkan password baru.
- Mengonfirmasi password baru.

**B. Reset oleh Super Admin**
- Pengguna menghubungi Super Admin.
- Super Admin melakukan verifikasi identitas.
- Super Admin memulai proses reset.
- Pengguna memperoleh mekanisme untuk menetapkan password baru.
- Aktivitas reset masuk ke audit log.

**C. Pemulihan mandiri**
- Disediakan sebagai opsi pengembangan.
- Menggunakan email atau nomor telepon yang telah diverifikasi.
- Menggunakan kode atau tautan pemulihan yang memiliki masa berlaku.
- Kode pemulihan tidak disimpan dalam bentuk teks biasa.

### 4.4 Manajemen Pengguna oleh Super Admin
Fitur:
- Tambah pengguna.
- Lihat daftar pengguna.
- Detail pengguna.
- Edit data pengguna.
- Aktifkan atau nonaktifkan akun.
- Reset password.
- Atur role.
- Cabut sesi login.
- Lihat riwayat aktivitas pengguna.

### 4.5 Profil Pengguna
Pengguna dapat mengelola:
- Nama lengkap.
- Username (perubahan dibatasi sesuai kebijakan).
- Email.
- Nomor telepon.
- Foto profil.
- Password.
- Preferensi tema.
- Preferensi notifikasi.

---

## 5. Dashboard

Dashboard menjadi halaman utama setelah login.

### 5.1 Informasi Utama
- Total saldo seluruh rekening.
- Total pemasukan bulan berjalan.
- Total pengeluaran bulan berjalan.
- Selisih pemasukan dan pengeluaran.
- Total aset.
- Total kewajiban.
- Total piutang.
- Kekayaan bersih.
- Progress tujuan keuangan.
- Ringkasan anggaran.

### 5.2 Visualisasi
- Grafik pemasukan dan pengeluaran.
- Grafik arus kas.
- Komposisi pengeluaran berdasarkan kategori.
- Komposisi aset dan kewajiban.
- Perbandingan anggaran dan realisasi.
- Progress tujuan keuangan.

### 5.3 Aktivitas Terbaru
Menampilkan transaksi terbaru dengan informasi:
- Tanggal.
- Keterangan.
- Kategori.
- Rekening.
- Nominal.
- Jenis transaksi.

Dashboard dapat disesuaikan berdasarkan hak akses pengguna.

---

## 6. Manajemen Rekening

Pengguna dapat memiliki banyak rekening dan dompet.

### 6.1 Jenis Rekening
- Rekening bank.
- E-wallet.
- Dompet tunai.

### 6.2 Fitur CRUD
Setiap rekening mendukung:
- **Create:** tambah rekening.
- **Read:** lihat daftar dan detail.
- **Update:** ubah informasi rekening.
- **Delete:** hapus atau arsipkan rekening.

### 6.3 Data Rekening
- ID rekening.
- User ID.
- Nama rekening.
- Jenis rekening.
- Nama bank atau penyedia.
- Nomor rekening atau identitas akun (opsional).
- Saldo awal.
- Tanggal saldo awal.
- Status aktif/nonaktif.
- Warna atau ikon rekening.
- Catatan.

### 6.4 Pengelolaan Saldo
Saldo dihitung berdasarkan:
- Saldo awal.
- Pemasukan.
- Pengeluaran.
- Transfer masuk.
- Transfer keluar.
- Tabungan.
- Penyesuaian saldo.

Jika pengguna mengubah saldo secara manual, sistem membuat transaksi penyesuaian agar riwayat saldo tetap dapat ditelusuri.

Rekening yang masih memiliki transaksi tidak dihapus secara permanen secara default. Sistem menawarkan arsip atau penonaktifan agar histori transaksi tetap terjaga.

---

## 7. Manajemen Kategori

Kategori digunakan untuk mengelompokkan pemasukan dan pengeluaran.

### 7.1 Jenis Kategori
- Kategori pemasukan.
- Kategori pengeluaran.

### 7.2 Fitur CRUD
- Tambah kategori.
- Lihat daftar kategori.
- Edit kategori.
- Hapus kategori.
- Aktifkan/nonaktifkan kategori.
- Atur ikon dan warna.
- Atur kategori induk dan subkategori.

### 7.3 Data Kategori
- ID kategori.
- User ID atau penanda kategori sistem.
- Nama kategori.
- Jenis kategori.
- Kategori induk.
- Ikon.
- Warna.
- Deskripsi.
- Status.

### 7.4 Contoh Kategori

**Pemasukan:**
- Gaji.
- Bonus.
- Hasil usaha.
- Hadiah.
- Pendapatan lainnya.

**Pengeluaran:**
- Makanan.
- Transportasi.
- Tagihan.
- Pendidikan.
- Kesehatan.
- Belanja.
- Hiburan.
- Rumah tangga.

Kategori dapat disediakan sebagai kategori awal sistem dan dapat ditambah atau disesuaikan oleh pengguna sesuai hak akses. Kategori yang telah digunakan dalam transaksi tidak boleh dihapus dengan cara yang merusak histori transaksi.

---

## 8. Manajemen Transaksi

### 8.1 Jenis Transaksi
- Pemasukan.
- Pengeluaran.
- Transfer.
- Tabungan.
- Penyesuaian saldo.

### 8.2 Data Transaksi
- ID transaksi.
- User ID.
- Tanggal transaksi.
- Jenis transaksi.
- Nominal.
- Rekening sumber.
- Rekening tujuan.
- Kategori.
- Deskripsi.
- Catatan.
- Lampiran atau referensi Smart Scan.
- Waktu pembuatan.
- Waktu perubahan.

### 8.3 Fitur
- Tambah transaksi.
- Lihat transaksi.
- Edit transaksi.
- Hapus transaksi.
- Pencarian transaksi.
- Filter tanggal.
- Filter kategori.
- Filter rekening.
- Filter jenis transaksi.
- Pengurutan data.
- Ekspor transaksi.

### 8.4 Transfer
Transfer antar rekening tidak dihitung sebagai pemasukan atau pengeluaran konsolidasi. Sistem membuat hubungan antara transaksi keluar dan transaksi masuk agar saldo kedua rekening berubah secara benar tanpa menggandakan arus kas.

### 8.5 Validasi
- Nominal harus valid dan lebih besar dari nol.
- Rekening sumber dan tujuan tidak boleh sama untuk transfer.
- Transaksi harus memiliki jenis yang jelas.
- Tanggal transaksi wajib diisi.
- Pengubahan transaksi harus memperbarui saldo dan laporan terkait.

---

## 9. Tabungan dan Tujuan Keuangan

### 9.1 Tujuan Keuangan
Pengguna dapat membuat target keuangan.

Data:
- Nama tujuan.
- Target nominal.
- Nominal terkumpul.
- Tanggal mulai.
- Tenggat waktu.
- Rekening terkait.
- Deskripsi.
- Status.

### 9.2 Kontribusi
Pengguna dapat:
- Menambahkan kontribusi.
- Melihat histori kontribusi.
- Mengubah kontribusi sesuai izin.
- Menghapus kontribusi sesuai izin.

Setiap kontribusi memiliki tanggal, nominal, sumber rekening, dan catatan.

### 9.3 Progress
Sistem menghitung persentase pencapaian:

$$\text{Progress} = \frac{\text{Total kontribusi}}{\text{Target nominal}} \times 100\%$$

---

## 10. Anggaran Bulanan

Pengguna dapat menetapkan anggaran berdasarkan kategori pengeluaran.

**Data:**
- Bulan dan tahun.
- Kategori.
- Nominal anggaran.
- Nominal realisasi.
- Sisa anggaran.

**Fitur:**
- Tambah anggaran.
- Edit anggaran.
- Hapus anggaran.
- Lihat penggunaan anggaran.
- Peringatan saat anggaran mendekati batas.
- Peringatan ketika anggaran terlampaui.

Realisasi anggaran dihitung dari transaksi pengeluaran pada kategori dan periode terkait. Transfer antar rekening tidak dihitung sebagai pengeluaran anggaran.

---

## 11. Aset, Kewajiban, dan Piutang

### 11.1 Aset
Contoh: Kendaraan, Properti, Peralatan, Barang berharga, Aset lainnya.

Data:
- Nama aset.
- Jenis aset.
- Nilai saat ini.
- Tanggal pencatatan.
- Catatan.

### 11.2 Kewajiban
Contoh: Utang pribadi, Cicilan, Pinjaman, Kewajiban lainnya.

Data:
- Nama kewajiban.
- Total kewajiban.
- Sisa kewajiban.
- Tanggal jatuh tempo.
- Pihak terkait.
- Catatan.

### 11.3 Piutang
Data:
- Nama pihak.
- Nominal piutang.
- Tanggal pemberian.
- Tanggal jatuh tempo.
- Status pembayaran.
- Riwayat pembayaran.

### 11.4 Histori Nilai
Aset, kewajiban, dan piutang menyimpan histori perubahan nilai. Sistem tidak hanya menyimpan nilai terbaru, tetapi juga catatan perubahan beserta tanggalnya.

---

## 12. Tagihan dan Pengingat

Pengguna dapat membuat tagihan berulang maupun tidak berulang.

Contoh: Listrik, Air, Internet, Telepon, Sewa, Cicilan, Langganan.

**Data:**
- Nama tagihan.
- Nominal.
- Kategori.
- Tanggal jatuh tempo.
- Periode.
- Rekening pembayaran.
- Status pembayaran.
- Frekuensi pengulangan.

Sistem menyediakan pengingat sebelum tanggal jatuh tempo sesuai konfigurasi. Tagihan yang dibayar dapat dikaitkan dengan transaksi pengeluaran agar tidak terjadi pencatatan ganda.

---

## 13. Investasi

Investasi pada tahap awal dicatat secara manual.

**Data:**
- Nama investasi.
- Jenis investasi.
- Platform atau penyedia.
- Modal awal.
- Jumlah unit.
- Harga perolehan.
- Nilai saat ini.
- Tanggal pembelian.
- Catatan.

**Fitur:**
- Tambah investasi.
- Edit investasi.
- Hapus investasi.
- Histori pembelian.
- Histori penjualan.
- Perubahan nilai secara manual.
- Ringkasan portofolio.

Arsitektur disiapkan agar pemantauan nilai pasar dapat ditambahkan kemudian. Super Admin memiliki pengaturan untuk mengaktifkan atau menonaktifkan fitur pemantauan nilai pasar ketika integrasi data tersedia.

---

## 14. Smart Scan

Smart Scan membantu pengguna memasukkan data keuangan dari foto atau dokumen.

### 14.1 Jenis Dokumen
1. Struk belanja.
2. Bukti transfer bank atau e-wallet.
3. Tagihan listrik, air, dan internet.
4. Invoice atau nota pembelian.
5. Mutasi rekening atau rekening koran.
6. Foto catatan keuangan tulisan tangan.

### 14.2 Alur Smart Scan
1. Pengguna membuka Smart Scan.
2. Memilih jenis dokumen atau menggunakan deteksi otomatis.
3. Mengambil foto atau mengunggah gambar.
4. Sistem memproses dan mengompresi gambar.
5. Sistem menjalankan OCR.
6. Sistem mengidentifikasi informasi dokumen.
7. Hasil ekstraksi ditampilkan untuk diperiksa.
8. Pengguna dapat memperbaiki data.
9. Pengguna mengonfirmasi.
10. Sistem menyimpan hasil dan membuat transaksi jika sesuai.

> *Tidak boleh ada perubahan saldo, transaksi, atau laporan sebelum pengguna mengonfirmasi hasil pemindaian.*

### 14.3 Informasi yang Diekstrak
- **Struk belanja:** Nama toko, Tanggal, Nama barang, Jumlah, Harga, Subtotal, Pajak, Total.
- **Bukti transfer:** Bank atau e-wallet, Nominal, Tanggal, Pengirim, Penerima, Nomor referensi.
- **Tagihan:** Nama penyedia, Periode tagihan, Nominal, Tanggal jatuh tempo, Nomor pelanggan.
- **Invoice:** Penerbit, Nomor invoice, Tanggal, Detail barang, Jumlah, Total.
- **Mutasi rekening:** Tanggal, Deskripsi, Debit, Kredit, Saldo.
- **Catatan tulisan tangan:** Tanggal, Keterangan, Nominal pemasukan atau pengeluaran.

### 14.4 Format Gambar
Sistem menerima format gambar yang dapat diproses, termasuk:
- JPG/JPEG
- PNG
- WebP
- HEIC/HEIF
- BMP
- GIF (GIF animasi diproses menggunakan frame pertama)
- Format gambar lain yang didukung oleh proses konversi

### 14.5 Batas Ukuran Gambar
Semua gambar wajib diproses dan dikompresi menjadi **maksimal 100 KB** sebelum disimpan.

Ketentuan:
- Batas berlaku untuk semua format gambar masukan.
- Format keluaran dapat berupa JPEG atau WebP.
- PNG transparan dapat dikonversi dengan latar putih.
- Backend wajib memvalidasi ukuran akhir.
- Gambar yang tidak dapat dikompresi hingga 100 KB dengan keterbacaan memadai tidak boleh disimpan sebagai hasil pemindaian yang dianggap valid.
- Pengguna diminta mengambil ulang foto jika hasil terlalu buram atau tidak terbaca.

### 14.6 Penyimpanan
- File gambar disimpan di Google Drive.
- Spreadsheet menyimpan metadata dan ID file, bukan Base64 gambar.
- File tidak dibuat publik.
- Akses file dikontrol melalui backend.
- Setiap file memiliki `user_id`.
- File dapat ditelusuri berdasarkan pengguna dan ID pemindaian.

### 14.7 Validasi dan Duplikasi
Sistem harus mendeteksi kemungkinan dokumen atau transaksi duplikat berdasarkan:
- Nominal.
- Tanggal.
- Nomor referensi.
- Rekening.
- Identitas dokumen.

Hasil deteksi duplikasi ditampilkan sebagai peringatan dan tidak otomatis menghapus data.

---

## 15. Help Desk WhatsApp

ArtoKulo menyediakan tombol Help Desk yang selalu mudah ditemukan di bagian kanan bawah layar.

### 15.1 Tampilan
- Tombol mengambang di kanan bawah.
- Menggunakan ikon WhatsApp atau ikon bantuan.
- Tetap responsif pada ponsel dan desktop.
- Tidak menutupi tombol penting.
- Dapat disesuaikan melalui pengaturan Super Admin.

### 15.2 Manajemen Help Desk oleh Super Admin
Super Admin dapat:
- Mengaktifkan atau menonaktifkan Help Desk.
- Mengubah nomor WhatsApp admin.
- Mengubah teks bantuan.
- Mengubah teks pembuka pesan WhatsApp.
- Mengunggah logo atau gambar Help Desk.
- Menggunakan URL gambar dari internet.
- Melihat preview sebelum menyimpan perubahan.

### 15.3 Interaksi Tombol
Ketika tombol Help Desk diklik:
- Menampilkan popup atau panel informasi.
- Menampilkan logo atau gambar.
- Menampilkan teks bantuan yang telah dikonfigurasi.
- Menampilkan tombol untuk menghubungi admin melalui WhatsApp.

Tombol WhatsApp membuka percakapan dengan nomor admin yang telah ditentukan. Nomor WhatsApp dan teks pesan harus dapat diubah oleh Super Admin tanpa mengubah source code frontend.

### 15.4 Popup Logo
Logo atau ikon yang diklik dapat membuka popup informasi di area kiri atas layar. Popup berisi teks informasi yang dapat diatur oleh Super Admin.

Ketentuan:
- Posisi popup menyesuaikan ukuran layar.
- Tidak boleh keluar dari area viewport.
- Dapat ditutup.
- Teks dan gambar dapat diperbarui dari panel administrasi.

---

## 16. Manajemen Logo dan Identitas Visual

Super Admin dapat mengelola identitas visual ArtoKulo.

### 16.1 Pengelolaan Logo
Pilihan sumber logo:
- Upload file gambar.
- Memasukkan URL gambar dari internet.

Sistem harus memvalidasi:
- URL dapat diakses.
- Format gambar didukung.
- File tidak berbahaya.
- Ukuran dan dimensi gambar sesuai.
- Gambar dapat ditampilkan dengan benar.

### 16.2 Lokasi Penggunaan Logo
Logo dapat digunakan pada:
- Halaman login.
- Header aplikasi.
- Menu navigasi.
- PWA/app icon.
- Halaman profil.
- Laporan PDF.
- Halaman Help Desk.

### 16.3 Popup Informasi Logo
Ketika logo diklik:
- Menampilkan popup informasi.
- Popup muncul di kiri atas layar jika ruang memungkinkan.
- Konten berupa teks yang dikelola Super Admin.
- Pengguna dapat menutup popup.

Pengaturan logo dan popup dapat diubah tanpa perlu memperbarui file aplikasi di GitHub Pages.

---

## 17. Laporan dan Statistik

### 17.1 Laporan
- Laporan pemasukan.
- Laporan pengeluaran.
- Laporan arus kas.
- Laporan saldo rekening.
- Laporan anggaran.
- Laporan aset.
- Laporan kewajiban.
- Laporan piutang.
- Laporan investasi.
- Laporan kekayaan bersih.

### 17.2 Filter
- Harian.
- Mingguan.
- Bulanan.
- Tahunan.
- Rentang tanggal.
- Rekening.
- Kategori.
- Jenis transaksi.

### 17.3 Ekspor
Laporan dapat diekspor ke format yang didukung, terutama **PDF** dan **spreadsheet**.

### 17.4 Perhitungan Kekayaan Bersih

$$\text{Kekayaan Bersih} = \text{Total Aset} - \text{Total Kewajiban}$$

Piutang dapat ditampilkan sebagai bagian dari aset sesuai pengaturan klasifikasi agar tidak dihitung dua kali. Transfer internal tidak menambah pemasukan atau pengeluaran konsolidasi.

---

## 18. Backup dan Pemulihan Data

### 18.1 Lokasi Backup
Backup disimpan di Google Drive khusus milik pengelola ArtoKulo, bukan di Drive pribadi masing-masing pengguna.

### 18.2 Jadwal Backup
Super Admin dapat memilih:
- Harian.
- Mingguan.
- Bulanan.
- Tahunan.

### 18.3 Pengaturan Backup
- Aktif/nonaktif backup otomatis.
- Pilih frekuensi.
- Atur waktu pelaksanaan.
- Atur retensi backup.
- Lihat histori backup.
- Jalankan backup manual.
- Lihat status backup.
- Pulihkan backup sesuai hak akses.

### 18.4 Isi Backup
Backup mencakup:
- Data pengguna, rekening, transaksi, kategori, anggaran, tujuan keuangan, kontribusi, aset, kewajiban, piutang, tagihan, investasi, konfigurasi sistem, dan metadata Smart Scan.
- File gambar Smart Scan perlu ditangani sebagai bagian dari kebijakan backup file tersendiri atau melalui mekanisme backup Drive yang tervalidasi.

### 18.5 Keamanan Backup
- Backup tidak boleh tersedia untuk publik.
- Akses dibatasi kepada pengelola berwenang.
- Setiap backup memiliki waktu dan identitas proses.
- Proses restore harus dicatat di audit log.
- Restore harus memvalidasi konsistensi data.
- Penghapusan akun harus memperhatikan salinan backup agar data yang sudah dihapus tidak muncul kembali tanpa sengaja.

---

## 19. Audit Log

Audit log merupakan fitur penting dan wajib tersedia.

### 19.1 Aktivitas yang Dicatat
- Login dan logout.
- Login gagal.
- Reset password.
- Perubahan profil.
- Penambahan, perubahan, dan penghapusan data.
- Perubahan saldo, rekening, dan kategori.
- Perubahan role, permission, dan konfigurasi sistem.
- Upload dan penghapusan file.
- Backup dan restore.
- Aktivitas Super Admin.

### 19.2 Informasi Audit
- ID log.
- User ID pelaku.
- Role pelaku.
- Waktu aktivitas.
- Jenis aktivitas.
- Modul.
- ID data terkait.
- Ringkasan perubahan.
- Status berhasil/gagal.
- Informasi perangkat atau sesi jika tersedia.

Audit log harus dilindungi dari perubahan oleh pengguna biasa. Data sensitif seperti password, token sesi, dan kode pemulihan tidak boleh dicatat.

---

## 20. Pengaturan Sistem oleh Super Admin

Panel Super Admin menyediakan:
- Manajemen pengguna, role, dan permission.
- Manajemen logo dan Help Desk.
- Manajemen kategori sistem.
- Pengaturan dan histori backup.
- Pengaturan Smart Scan dan investasi.
- Audit log.
- Pengaturan aplikasi dan notifikasi.

Semua pengaturan sistem disimpan di backend agar perubahan berlaku untuk seluruh pengguna tanpa perlu memperbarui frontend.

---

## 21. Desain UI/UX

### 21.1 Prinsip Desain
Modern, bersih, ringkas, mudah dipahami, responsif, konsisten, aksesibel, dan tidak terlalu padat.

### 21.2 Referensi Layout
Menggunakan pola layout dari contoh DRMS sebagai referensi:
- App bar atau header.
- Navigasi bawah pada perangkat mobile.
- Navigasi samping atau layout adaptif pada desktop.
- Kartu informasi, tombol aksi, form input, dialog/popup, toast notifikasi.
- Tema terang dan gelap.

Identitas visual tetap menggunakan karakter ArtoKulo dan tidak menyalin branding DRMS.

### 21.3 Navigasi Utama
Menu yang disarankan:
1. Dashboard
2. Transaksi
3. Rekening
4. Anggaran
5. Smart Scan
6. Laporan
7. Menu lainnya *(Kategori, Tabungan dan tujuan, Aset, Kewajiban, Piutang, Tagihan, Investasi)*
8. Profil

Menu yang muncul mengikuti permission pengguna.

### 21.4 Tema
Mendukung Light Mode, Dark Mode, dan Preferensi sistem. Pilihan tema dapat disimpan pada profil pengguna.

### 21.5 Palet Warna Rekomendasi

| Elemen | Warna |
| :--- | :--- |
| Primary | `#123C35` |
| Primary Active | `#1E8A70` |
| Accent | `#D6A84F` |
| Background | `#F6F7F2` |
| Card | `#FFFFFF` |
| Main Text | `#172522` |
| Secondary Text | `#64736E` |
| Border | `#DCE5DF` |
| Income | `#16845B` |
| Expense | `#D94848` |

Tema gelap menggunakan turunan warna yang tetap menjaga kontras dan keterbacaan.

---

## 22. Struktur Database Google Spreadsheet

Semua tabel menggunakan `user_id` untuk data yang dimiliki pengguna.

### Sistem dan Pengguna
- `Users`
- `User_Sessions`
- `User_Settings`
- `Roles`
- `Permissions`
- `Role_Permissions`
- `User_Roles`

### Keuangan
- `Accounts`
- `Transactions`
- `Categories`
- `Budgets`
- `Goals`
- `Goal_Contributions`
- `Assets`
- `Asset_History`
- `Liabilities`
- `Liability_History`
- `Receivables`
- `Receivable_Payments`
- `Bills`
- `Investments`
- `Investment_History`

### Smart Scan
- `Scan_Documents`
- `Scan_Results`

### Administrasi
- `App_Settings`
- `Helpdesk_Settings`
- `Branding_Settings`
- `Backup_Settings`
- `Backup_Logs`
- `Audit_Logs`

### Ketentuan Struktur
- Setiap tabel memiliki primary ID unik.
- Setiap data pengguna memiliki `user_id`.
- Data yang saling berhubungan menggunakan ID referensi.
- Waktu pembuatan dan perubahan dicatat.
- Penghapusan data penting menggunakan soft delete atau arsip.
- Struktur tabel harus mendukung penambahan modul tanpa merusak data lama.

---

## 23. Keamanan Sistem

Persyaratan minimum:
1. Password disimpan dalam bentuk hash menggunakan algoritma password hashing yang sesuai (bukan teks biasa).
2. Token sesi harus acak dan sulit ditebak.
3. Backend wajib memeriksa autentikasi dan permission pada setiap permintaan.
4. Setiap query data pengguna wajib dibatasi berdasarkan `user_id`.
5. Input harus divalidasi di frontend dan backend.
6. Terapkan pembatasan percobaan login.
7. Rahasia dan kredensial tidak boleh diletakkan di repository GitHub Pages.
8. Google Spreadsheet dan Drive harus memiliki pembatasan akses.
9. Operasi penting harus dicatat dalam audit log.
10. File Smart Scan tidak boleh menggunakan akses publik.
11. URL gambar eksternal harus divalidasi dan dimuat dengan kebijakan keamanan yang tepat.
12. Sesi dapat dicabut oleh pengguna atau Super Admin sesuai hak akses.
13. Proses backup dan restore harus memiliki kontrol akses.

> *Google Apps Script memiliki batas eksekusi dan kuota layanan. Implementasi harus mempertimbangkan batas tersebut, terutama untuk pemrosesan gambar, OCR, backup, dan operasi Spreadsheet berskala besar.*

---

## 24. Kebutuhan Nonfungsional

- **Responsivitas:** Dapat digunakan pada ponsel Android, iPhone, tablet, laptop, dan desktop.
- **Performa:** Tampilan awal ringan, data tabel menggunakan pagination/pemuatan bertahap, operasi berat tidak memblokir antarmuka, gambar dikompresi sebelum disimpan.
- **Keandalan:** Perubahan transaksi konsisten, kegagalan penyimpanan ditampilkan jelas, status sinkronisasi terlihat, backup memiliki status dan catatan kegagalan.
- **Aksesibilitas:** Label form jelas, kontras teks memadai, navigasi keyboard didukung, fokus elemen terlihat, ikon memiliki label aksesibel, informasi tidak hanya dibedakan melalui warna.

---

## 25. Kriteria Penerimaan Utama

1. Pengguna dapat login menggunakan username dan password.
2. Remember Me bekerja sesuai kebijakan sesi.
3. Super Admin dapat membuat role dan permission sendiri.
4. Backend mencegah pengguna mengakses data pengguna lain.
5. Pengguna dapat mengelola banyak rekening.
6. Pengguna dapat CRUD kategori pemasukan dan pengeluaran.
7. Transaksi memperbarui saldo rekening dengan benar.
8. Transfer internal tidak menggandakan pemasukan atau pengeluaran.
9. Pengguna dapat mengelola anggaran dan tujuan keuangan.
10. Aset, kewajiban, dan piutang memiliki histori nilai.
11. Pengguna dapat mencatat tagihan dan investasi.
12. Smart Scan menerima gambar dan membatasi hasil kompresi maksimal 100 KB.
13. Hasil OCR harus diperiksa dan dikonfirmasi sebelum menjadi transaksi.
14. Help Desk dapat diarahkan ke nomor WhatsApp yang dikelola Super Admin.
15. Logo dapat diunggah atau menggunakan URL yang divalidasi.
16. Popup informasi logo dapat menampilkan teks konfigurasi.
17. Backup otomatis dapat dijadwalkan ke Google Drive pengelola.
18. Audit log mencatat aktivitas penting.
19. Dashboard dan laporan menampilkan perhitungan yang konsisten.
20. Tampilan responsif dan mendukung tema terang serta gelap.

---

## 26. Tahapan Pengembangan

- **Tahap 1 — Fondasi Sistem:** Struktur frontend, backend Apps Script, database Spreadsheet, login, session, manajemen pengguna, role dan permission, profil.
- **Tahap 2 — Modul Keuangan Dasar:** Dashboard, rekening, kategori, transaksi, transfer, saldo, pencarian dan filter.
- **Tahap 3 — Perencanaan Keuangan:** Anggaran, tabungan, tujuan keuangan, aset, kewajiban, piutang, tagihan, investasi.
- **Tahap 4 — Smart Scan:** Upload gambar, kompresi 100 KB, OCR, ekstraksi data, review hasil, deteksi duplikasi, konfirmasi transaksi.
- **Tahap 5 — Administrasi:** Help Desk WhatsApp, manajemen logo, pengaturan aplikasi, audit log, backup dan restore.
- **Tahap 6 — Penyempurnaan:** Laporan, ekspor PDF, tema gelap, PWA, optimasi performa, pengujian keamanan, pengujian lintas perangkat.

---

## 27. Fitur Pengembangan Lanjutan

Fitur yang dapat ditambahkan setelah sistem inti stabil:
- Pemantauan nilai pasar investasi.
- Integrasi notifikasi lebih lanjut.
- Pemulihan password mandiri.
- Analisis pola pengeluaran.
- Rekomendasi anggaran berbasis histori.
- Analisis tren kekayaan bersih.
- Integrasi sumber data keuangan eksternal.

Fitur pengembangan lanjutan tidak boleh mengubah prinsip utama: seluruh pengguna mendapatkan akses fitur sesuai permission, tanpa pembagian Free dan Premium.

---

## 28. Prinsip Utama Produk

1. Semua fitur utama tersedia tanpa paket Free/Premium.
2. Setiap pengguna memiliki data pribadi yang terisolasi.
3. Super Admin memiliki kendali administrasi dan konfigurasi.
4. Hak akses dikelola secara fleksibel melalui RBAC.
5. Saldo dan laporan harus konsisten dengan transaksi.
6. Smart Scan tidak menyimpan transaksi tanpa konfirmasi pengguna.
7. Setiap aktivitas penting dapat ditelusuri melalui audit log.
8. Backup disimpan di Google Drive khusus pengelola.
9. Identitas visual ArtoKulo dapat dikelola tanpa mengubah source code.
10. Sistem harus siap dikembangkan tanpa mengorbankan keamanan dan integritas data.