# TECHNICAL DESIGN DOCUMENT (TDD)
## ArtoKulo — Personal Finance Management System

* **Versi:** 1.0
* **Tanggal:** 22 Desember 2026
* **Status:** Rancangan teknis
* **Frontend:** HTML, CSS, JavaScript
* **Backend:** Google Apps Script
* **Database:** Google Spreadsheet
* **File Storage:** Google Drive
* **Hosting:** GitHub Pages
* **Application Type:** Progressive Web App (PWA)

---

## 1. TUJUAN DOKUMEN

Dokumen ini menjelaskan rancangan teknis implementasi **ArtoKulo** berdasarkan PRD.

**Tujuan:**
1. Menentukan struktur database Google Spreadsheet.
2. Menentukan relasi antartabel.
3. Menentukan arsitektur frontend dan backend.
4. Menentukan endpoint atau fungsi API.
5. Menentukan mekanisme autentikasi dan otorisasi.
6. Menentukan aturan perhitungan saldo.
7. Menentukan proses Smart Scan.
8. Menentukan pengelolaan file Google Drive.
9. Menentukan backup dan restore.
10. Menentukan standar keamanan dan audit log.

---

## 2. ARSITEKTUR SISTEM

### 2.1 Diagram Arsitektur

```text
                    USER
                     |
                     v
           GITHUB PAGES (FRONTEND)
          HTML / CSS / JAVASCRIPT
                     |
                     v
              GOOGLE APPS SCRIPT
                  (BACKEND)
                     |
          +----------+----------+
          |          |          |
          v          v          v
      DATABASE     STORAGE    BACKUP
     SPREADSHEET   GOOGLE     GOOGLE
                   DRIVE      DRIVE
          |          |          |
          +----------+----------+
                     |
                     v
              RESPONSE JSON
                     |
                     v
                FRONTEND
```

### 2.2 Tanggung Jawab Komponen

#### Frontend
Menangani:
* Tampilan aplikasi.
* Form input.
* Navigasi.
* Validasi awal.
* Visualisasi grafik.
* Pengelolaan state.
* Interaksi pengguna.
* Tampilan error dan notifikasi.

> *Catatan: Frontend tidak boleh menjadi sumber keputusan otorisasi.*

#### Backend
Menangani:
* Autentikasi.
* Validasi sesi.
* Pemeriksaan role dan permission.
* Validasi kepemilikan data.
* Operasi database.
* Perhitungan saldo.
* Pengelolaan file.
* Backup.
* Audit log.

#### Google Spreadsheet
Menjadi penyimpanan data terstruktur.

#### Google Drive
Menyimpan:
* Foto Smart Scan.
* Logo aplikasi.
* Gambar Help Desk.
* File backup.
* File pendukung lainnya.

---

## 3. STRUKTUR PROJECT

### 3.1 Struktur Frontend

```text
artokulo/
│
├── index.html
├── manifest.json
├── service-worker.js
├── favicon.ico
│
├── assets/
│   ├── logo/
│   ├── icons/
│   ├── images/
│   └── fonts/
│
├── css/
│   ├── main.css
│   ├── variables.css
│   ├── responsive.css
│   ├── themes.css
│   ├── components.css
│   └── pages.css
│
├── js/
│   ├── app.js
│   ├── config.js
│   ├── router.js
│   ├── api.js
│   ├── auth.js
│   ├── permissions.js
│   ├── storage.js
│   ├── helpers.js
│   │
│   ├── modules/
│   │   ├── dashboard.js
│   │   ├── accounts.js
│   │   ├── transactions.js
│   │   ├── categories.js
│   │   ├── budgets.js
│   │   ├── goals.js
│   │   ├── assets.js
│   │   ├── liabilities.js
│   │   ├── receivables.js
│   │   ├── bills.js
│   │   ├── investments.js
│   │   ├── smart-scan.js
│   │   ├── reports.js
│   │   └── profile.js
│   │
│   └── admin/
│       ├── users.js
│       ├── roles.js
│       ├── settings.js
│       ├── branding.js
│       ├── helpdesk.js
│       ├── backup.js
│       └── audit.js
│
└── pages/
    ├── login.html
    ├── dashboard.html
    └── profile.html
```

Struktur dapat disesuaikan ketika implementasi dimulai. Source code frontend tidak menyimpan password, secret, atau kredensial akses Google.

### 3.2 Struktur Backend Apps Script

```text
ArtoKulo-Backend/
│
├── Config.gs
├── Router.gs
├── Response.gs
├── Auth.gs
├── Session.gs
├── Permission.gs
├── Validation.gs
├── Database.gs
├── Audit.gs
│
├── Users.gs
├── Accounts.gs
├── Categories.gs
├── Transactions.gs
├── Budgets.gs
├── Goals.gs
├── Assets.gs
├── Liabilities.gs
├── Receivables.gs
├── Bills.gs
├── Investments.gs
├── SmartScan.gs
├── Reports.gs
│
├── Branding.gs
├── Helpdesk.gs
├── Backup.gs
└── Triggers.gs
```

---

## 4. DATABASE DESIGN

### 4.1 Standar Database

Setiap tabel menggunakan:
* Primary ID unik.
* User ID jika data merupakan milik pengguna.
* Timestamp.
* Status data.
* Foreign key berupa ID referensi.

**Format ID yang disarankan:**
```text
USR-xxxxxxxx
ACC-xxxxxxxx
TRX-xxxxxxxx
CAT-xxxxxxxx
BUD-xxxxxxxx
GOAL-xxxxxxxx
SCAN-xxxxxxxx
```
ID harus dibuat di backend menggunakan generator acak yang aman.

**Format waktu:**
* Tanggal: `YYYY-MM-DD`
* Timestamp: ISO 8601 UTC.
* Zona waktu tampilan default: `Asia/Jakarta`.

Nominal uang disimpan sebagai angka bulat dalam satuan rupiah, bukan teks dengan pemisah ribuan.

### 4.2 Tabel `Users`

| Kolom | Keterangan |
| :--- | :--- |
| `user_id` | Primary key |
| `full_name` | Nama lengkap |
| `username` | Username unik |
| `password_hash` | Hash password |
| `password_updated_at` | Waktu perubahan password |
| `email` | Email |
| `email_verified` | Status verifikasi |
| `phone` | Nomor telepon |
| `phone_verified` | Status verifikasi |
| `profile_photo_file_id` | ID foto profil |
| `account_status` | `Active`/`Inactive`/`Locked` |
| `created_at` | Waktu dibuat |
| `updated_at` | Waktu diubah |
| `deleted_at` | Waktu penghapusan jika ada |

> *Password tidak boleh disimpan sebagai teks biasa.*

### 4.3 Tabel `User_Sessions`

| Kolom | Keterangan |
| :--- | :--- |
| `session_id` | ID sesi |
| `user_id` | Pemilik sesi |
| `token_hash` | Hash token sesi |
| `device_name` | Informasi perangkat |
| `created_at` | Waktu login |
| `last_activity_at` | Aktivitas terakhir |
| `expires_at` | Masa berlaku |
| `revoked_at` | Waktu pencabutan |
| `remember_me` | Status Remember Me |

> *Token asli tidak disimpan di Spreadsheet.*

### 4.4 Tabel `Roles`

| Kolom | Keterangan |
| :--- | :--- |
| `role_id` | Primary key |
| `role_name` | Nama role |
| `description` | Deskripsi |
| `is_system_role` | Role bawaan sistem |
| `status` | `Active`/`Inactive` |
| `created_at` | Waktu dibuat |
| `updated_at` | Waktu diubah |

### 4.5 Tabel `Permissions`

| Kolom | Keterangan |
| :--- | :--- |
| `permission_id` | Primary key |
| `module` | Nama modul |
| `action` | `view`/`create`/`edit`/`delete`/`export`/`manage` |
| `description` | Keterangan |
| `status` | Status |

### 4.6 Tabel `Role_Permissions`

| Kolom | Keterangan |
| :--- | :--- |
| `id` | Primary key |
| `role_id` | Referensi `Roles` |
| `permission_id` | Referensi `Permissions` |
| `created_at` | Waktu dibuat |

### 4.7 Tabel `User_Roles`

| Kolom | Keterangan |
| :--- | :--- |
| `id` | Primary key |
| `user_id` | Referensi `Users` |
| `role_id` | Referensi `Roles` |
| `assigned_by` | Admin pemberi role |
| `assigned_at` | Waktu penetapan |

### 4.8 Tabel `User_Settings`

| Kolom | Keterangan |
| :--- | :--- |
| `user_id` | Pemilik pengaturan |
| `theme` | `Light`/`Dark`/`System` |
| `currency` | `IDR` |
| `timezone` | Zona waktu |
| `notification_enabled` | Status notifikasi |
| `dashboard_preferences` | Preferensi dashboard |
| `updated_at` | Waktu perubahan |

### 4.9 Tabel `Accounts`

| Kolom | Keterangan |
| :--- | :--- |
| `account_id` | Primary key |
| `user_id` | Pemilik rekening |
| `account_name` | Nama rekening |
| `account_type` | `Bank`/`E-Wallet`/`Cash` |
| `provider_name` | Nama bank atau penyedia |
| `account_number` | Nomor rekening opsional |
| `opening_balance` | Saldo awal |
| `opening_date` | Tanggal saldo awal |
| `icon` | Ikon |
| `color` | Warna |
| `description` | Catatan |
| `status` | `Active`/`Archived` |
| `created_at` | Waktu dibuat |
| `updated_at` | Waktu diubah |
| `archived_at` | Waktu arsip |

> *Rekening yang sudah digunakan tidak boleh dihapus permanen melalui operasi CRUD biasa.*

### 4.10 Tabel `Categories`

| Kolom | Keterangan |
| :--- | :--- |
| `category_id` | Primary key |
| `user_id` | Pemilik kategori atau `NULL` untuk kategori sistem |
| `category_name` | Nama kategori |
| `category_type` | `Income`/`Expense` |
| `parent_category_id` | Referensi kategori induk |
| `icon` | Ikon |
| `color` | Warna |
| `description` | Deskripsi |
| `status` | `Active`/`Archived` |
| `created_at` | Waktu dibuat |
| `updated_at` | Waktu diubah |

> *Kategori yang sudah digunakan transaksi harus diarsipkan, bukan dihapus permanen.*

### 4.11 Tabel `Transactions`

| Kolom | Keterangan |
| :--- | :--- |
| `transaction_id` | Primary key |
| `user_id` | Pemilik transaksi |
| `transaction_date` | Tanggal transaksi |
| `transaction_type` | `Income`/`Expense`/`Transfer`/`Savings`/`Adjustment` |
| `amount` | Nominal |
| `account_id` | Rekening utama |
| `destination_account_id` | Rekening tujuan |
| `category_id` | Kategori |
| `description` | Keterangan |
| `notes` | Catatan |
| `reference_type` | `Manual`/`SmartScan`/`System` |
| `reference_id` | ID referensi |
| `transfer_group_id` | ID penghubung transfer |
| `status` | `Active`/`Voided` |
| `created_at` | Waktu dibuat |
| `updated_at` | Waktu diubah |
| `created_by` | Pembuat |
| `updated_by` | Pengubah |

> *Nominal transaksi harus lebih besar dari nol.*

### 4.12 Tabel `Budgets`

| Kolom | Keterangan |
| :--- | :--- |
| `budget_id` | Primary key |
| `user_id` | Pemilik |
| `category_id` | Kategori pengeluaran |
| `period_month` | Bulan |
| `period_year` | Tahun |
| `budget_amount` | Anggaran |
| `status` | `Active`/`Archived` |
| `created_at` | Waktu dibuat |
| `updated_at` | Waktu diubah |

### 4.13 Tabel `Goals`

| Kolom | Keterangan |
| :--- | :--- |
| `goal_id` | Primary key |
| `user_id` | Pemilik |
| `goal_name` | Nama tujuan |
| `target_amount` | Target |
| `start_date` | Tanggal mulai |
| `target_date` | Tenggat |
| `description` | Catatan |
| `status` | `Active`/`Completed`/`Cancelled` |
| `created_at` | Waktu dibuat |
| `updated_at` | Waktu diubah |

### 4.14 Tabel `Goal_Contributions`

| Kolom | Keterangan |
| :--- | :--- |
| `contribution_id` | Primary key |
| `user_id` | Pemilik |
| `goal_id` | Referensi `Goals` |
| `account_id` | Rekening |
| `transaction_id` | Transaksi terkait jika ada |
| `amount` | Nominal |
| `contribution_date` | Tanggal |
| `notes` | Catatan |
| `status` | `Active`/`Voided` |

### 4.15 Tabel `Assets` dan `Asset_History`

* **`Assets`:** `asset_id`, `user_id`, `asset_name`, `asset_type`, `current_value`, `acquisition_date`, `status`, `created_at`, `updated_at`
* **`Asset_History`:** `history_id`, `user_id`, `asset_id`, `previous_value`, `new_value`, `change_date`, `notes`, `created_at`

### 4.16 Tabel `Liabilities` dan `Liability_History`

* **`Liabilities`:** `liability_id`, `user_id`, `liability_name`, `liability_type`, `original_amount`, `outstanding_amount`, `due_date`, `status`, `created_at`, `updated_at`
* **`Liability_History`:** `history_id`, `user_id`, `liability_id`, `previous_amount`, `new_amount`, `change_date`, `notes`, `created_at`

### 4.17 Tabel `Receivables` dan `Receivable_Payments`

* **`Receivables`:** `receivable_id`, `user_id`, `debtor_name`, `original_amount`, `outstanding_amount`, `start_date`, `due_date`, `status`, `notes`, `created_at`, `updated_at`
* **`Receivable_Payments`:** `payment_id`, `user_id`, `receivable_id`, `transaction_id`, `amount`, `payment_date`, `notes`, `status`

### 4.18 Tabel `Bills`

* `bill_id`, `user_id`, `bill_name`, `provider_name`, `category_id`, `amount`, `due_date`, `recurrence_type`, `recurrence_interval`, `account_id`, `payment_transaction_id`, `status`, `created_at`, `updated_at`

### 4.19 Tabel `Investments` dan `Investment_History`

* **`Investments`:** `investment_id`, `user_id`, `investment_name`, `investment_type`, `provider_name`, `initial_capital`, `units`, `average_purchase_price`, `current_value`, `monitoring_enabled`, `status`, `created_at`, `updated_at`
* **`Investment_History`:** `history_id`, `user_id`, `investment_id`, `event_type`, `units`, `amount`, `unit_price`, `event_date`, `notes`, `created_at`

### 4.20 Tabel Smart Scan

* **`Scan_Documents`:** `scan_id`, `user_id`, `document_type`, `drive_file_id`, `file_name`, `file_size`, `mime_type`, `scan_status`, `created_at`, `updated_at`
* **`Scan_Results`:** `result_id`, `scan_id`, `user_id`, `extracted_data_json`, `confidence_score`, `review_status`, `transaction_id`, `created_at`, `updated_at`

### 4.21 Tabel `App_Settings`
* `setting_id`, `setting_key`, `setting_value`, `setting_type`, `updated_by`, `updated_at`

### 4.22 Tabel `Branding_Settings`
* `branding_id`, `logo_file_id`, `logo_source_type`, `logo_source_url`, `logo_popup_text`, `app_name`, `favicon_file_id`, `updated_by`, `updated_at`

### 4.23 Tabel `Helpdesk_Settings`
* `helpdesk_id`, `enabled`, `whatsapp_number`, `welcome_text`, `whatsapp_message`, `image_file_id`, `image_source_url`, `updated_by`, `updated_at`

### 4.24 Tabel `Backup_Settings`
* `backup_id`, `enabled`, `frequency`, `interval_value`, `schedule_time`, `retention_count`, `destination_folder_id`, `updated_by`, `updated_at`

### 4.25 Tabel `Backup_Logs`
* `backup_log_id`, `backup_type`, `backup_start`, `backup_end`, `spreadsheet_backup_file_id`, `drive_backup_folder_id`, `status`, `error_message`, `created_by`

### 4.26 Tabel `Audit_Logs`
* `audit_id`, `user_id`, `role_id`, `action`, `module`, `record_id`, `old_value_json`, `new_value_json`, `status`, `ip_or_request_context`, `created_at`

> *Password, session token, kode pemulihan, dan rahasia autentikasi tidak boleh dimasukkan ke audit log.*

---

## 5. RELASI DATA

```text
Users
 |
 +---- User_Sessions
 |
 +---- User_Roles ---- Roles
 |                       |
 |                       +---- Role_Permissions ---- Permissions
 |
 +---- Accounts
 |
 +---- Categories
 |        |
 |        +---- Transactions
 |
 +---- Transactions
 |
 +---- Budgets ---- Categories
 |
 +---- Goals ---- Goal_Contributions
 |
 +---- Assets ---- Asset_History
 |
 +---- Liabilities ---- Liability_History
 |
 +---- Receivables ---- Receivable_Payments
 |
 +---- Bills
 |
 +---- Investments ---- Investment_History
 |
 +---- Scan_Documents ---- Scan_Results
 |
 +---- Audit_Logs
```

Setiap relasi harus memvalidasi `user_id` yang sama. Pengecualian hanya berlaku untuk data sistem yang memang dirancang untuk dipakai bersama, seperti kategori bawaan.

---

## 6. API DESIGN

### 6.1 Standar Request

Frontend berkomunikasi dengan Google Apps Script melalui satu endpoint aplikasi.

**Format request:**
```json
{
  "action": "accounts.list",
  "session_token": "SESSION_TOKEN",
  "payload": {}
}
```

**Format response sukses:**
```json
{
  "success": true,
  "data": {},
  "message": "Berhasil"
}
```

**Format response gagal:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data tidak valid"
  }
}
```

Token sesi dikirim melalui mekanisme autentikasi yang telah ditetapkan. Jika menggunakan POST JSON, implementasi Apps Script harus memperhatikan batasan CORS dan preflight; gunakan pola request yang sesuai dengan Web App Apps Script dan jangan mengandalkan CORS sebagai kontrol keamanan.

### 6.2 Authentication API

| Action | Fungsi |
| :--- | :--- |
| `auth.login` | Login |
| `auth.logout` | Logout |
| `auth.me` | Informasi sesi aktif |
| `auth.changePassword` | Ganti password |
| `auth.requestReset` | Permintaan reset |
| `auth.resetPassword` | Menetapkan password baru |
| `auth.revokeSession` | Cabut sesi |

### 6.3 User API

| Action | Fungsi |
| :--- | :--- |
| `users.list` | Daftar pengguna |
| `users.get` | Detail pengguna |
| `users.create` | Tambah pengguna |
| `users.update` | Ubah pengguna |
| `users.deactivate` | Nonaktifkan akun |
| `users.assignRole` | Tetapkan role |
| `users.resetPassword` | Reset oleh admin |

### 6.4 Role API

| Action | Fungsi |
| :--- | :--- |
| `roles.list` | Daftar role |
| `roles.create` | Buat role |
| `roles.update` | Ubah role |
| `roles.archive` | Arsipkan role |
| `roles.assignPermission` | Atur permission |
| `roles.removePermission` | Cabut permission |

### 6.5 Account API

| Action | Fungsi |
| :--- | :--- |
| `accounts.list` | Daftar rekening |
| `accounts.get` | Detail rekening |
| `accounts.create` | Tambah rekening |
| `accounts.update` | Ubah rekening |
| `accounts.archive` | Arsip rekening |
| `accounts.balance` | Hitung saldo |
| `accounts.adjustBalance` | Penyesuaian saldo |

### 6.6 Category API

| Action | Fungsi |
| :--- | :--- |
| `categories.list` | Daftar kategori |
| `categories.create` | Tambah kategori |
| `categories.update` | Ubah kategori |
| `categories.archive` | Arsip kategori |

### 6.7 Transaction API

| Action | Fungsi |
| :--- | :--- |
| `transactions.list` | Daftar transaksi |
| `transactions.get` | Detail transaksi |
| `transactions.create` | Tambah transaksi |
| `transactions.update` | Ubah transaksi |
| `transactions.void` | Batalkan transaksi |
| `transactions.summary` | Ringkasan transaksi |

### 6.8 Modul Lainnya

| Modul | Action |
| :--- | :--- |
| Budget | `budgets.list` / `create` / `update` / `archive` |
| Goal | `goals.list` / `create` / `update` / `archive` |
| Contribution | `contributions.create` / `update` / `void` |
| Asset | `assets.list` / `create` / `update` / `archive` |
| Liability | `liabilities.list` / `create` / `update` / `archive` |
| Receivable | `receivables.list` / `create` / `update` / `archive` |
| Bills | `bills.list` / `create` / `update` / `archive` / `pay` |
| Investment | `investments.list` / `create` / `update` / `archive` |
| Scan | `scan.upload` / `process` / `review` / `confirm` |
| Report | `reports.dashboard` / `reports.cashflow` / `reports.export` |
| Branding | `branding.get` / `branding.update` |
| Help Desk | `helpdesk.get` / `helpdesk.update` |
| Backup | `backup.run` / `backup.list` / `backup.restore` |
| Audit | `audit.list` / `audit.get` |

Setiap action harus memiliki pemeriksaan permission dan kepemilikan data.

---

## 7. AUTENTIKASI DAN OTORISASI

### 7.1 Alur Login

```text
User membuka aplikasi
        |
        v
Masukkan username dan password
        |
        v
Frontend mengirim request login
        |
        v
Backend memvalidasi username
        |
        v
Verifikasi password hash
        |
        v
Cek status akun
        |
        v
Buat token sesi acak
        |
        v
Simpan hash token sesi
        |
        v
Kirim token ke frontend
        |
        v
Dashboard
```

### 7.2 Penyimpanan Password

Gunakan algoritma password hashing yang dirancang untuk password, seperti Argon2id atau bcrypt, dengan salt unik. Karena Google Apps Script tidak menyediakan seluruh pustaka kriptografi secara native, implementasi harus memilih metode yang benar-benar tersedia dan dapat diuji. Jangan membuat algoritma hash sendiri.

### 7.3 Session

* Token sesi dibuat secara acak menggunakan sumber randomness yang aman.
* Backend menyimpan hash token.
* Token memiliki waktu kedaluwarsa.
* Logout mencabut sesi.
* Sesi pengguna nonaktif ditolak.
* Super Admin dapat mencabut sesi pengguna.

Token sebaiknya disimpan di penyimpanan browser yang paling aman dan memungkinkan implementasi. Apps Script Web App tidak otomatis memberikan pola cookie `HttpOnly` first-party seperti backend web konvensional. Risiko XSS dan pencurian token harus diminimalkan.

### 7.4 Permission Check

```text
request
  |
  v
validate session
  |
  v
load user and roles
  |
  v
check module permission
  |
  v
check record ownership
  |
  v
execute operation
  |
  v
write audit log
```

Menyembunyikan tombol Edit di frontend bukan pengganti pemeriksaan backend.

### 7.5 Proteksi Super Admin

* Tidak boleh ada pengguna yang dapat menaikkan role sendiri.
* Perubahan role Super Admin wajib diaudit.
* Penghapusan atau penurunan hak akses Super Admin terakhir harus dicegah.
* Operasi sensitif membutuhkan verifikasi ulang.
* Super Admin tidak boleh melihat password pengguna.

---

## 8. ATURAN PERHITUNGAN SALDO

### 8.1 Rumus Saldo

$$\text{Saldo akhir} = \text{Saldo awal} + \text{Total pemasukan} + \text{Transfer masuk} - \text{Total pengeluaran} - \text{Transfer keluar} + \text{Penyesuaian saldo}$$

Transaksi `Voided` atau dibatalkan tidak dihitung.

### 8.2 Pemasukan
Contoh:
* Saldo awal: $\text{Rp}1.000.000$
* Pemasukan: $\text{Rp}500.000$
* **Saldo akhir:** $\text{Rp}1.500.000$

### 8.3 Pengeluaran
Contoh:
* Saldo awal: $\text{Rp}1.000.000$
* Pengeluaran: $\text{Rp}200.000$
* **Saldo akhir:** $\text{Rp}800.000$

### 8.4 Transfer
Contoh:
* Rekening A: $\text{Rp}2.000.000$
* Rekening B: $\text{Rp}500.000$
* Transfer: $\text{Rp}300.000$ dari A ke B.

Hasil:
* Rekening A: $\text{Rp}1.700.000$
* Rekening B: $\text{Rp}800.000$

Transfer tidak dihitung sebagai pemasukan atau pengeluaran konsolidasi.

### 8.5 Penyesuaian Saldo

Apabila pengguna mengetahui saldo sebenarnya berbeda dengan saldo sistem, sistem menghitung selisih.

Contoh:
* Saldo sistem: $\text{Rp}1.000.000$
* Saldo sebenarnya: $\text{Rp}950.000$
* Penyesuaian: $-\text{Rp}50.000$

Sistem membuat transaksi bertipe `Adjustment` sebesar $\text{Rp}50.000$ dengan arah pengurangan. Penyesuaian tidak boleh mengganti saldo awal atau menghapus histori transaksi.

### 8.6 Perubahan dan Pembatalan Transaksi

Ketika transaksi diedit:
1. Validasi transaksi lama.
2. Validasi data baru.
3. Hitung dampak perubahan.
4. Simpan perubahan.
5. Perbarui hasil perhitungan saldo.
6. Catat audit log.

Ketika transaksi dibatalkan:
* Ubah status menjadi `Voided`.
* Jangan langsung menghapus histori.
* Saldo dihitung ulang tanpa transaksi tersebut.

Operasi perubahan yang berkaitan dengan saldo harus dilakukan sebagai satu proses yang terlindungi dari perubahan bersamaan.

---

## 9. SMART SCAN DESIGN

### 9.1 Alur

```text
Upload gambar
     |
     v
Validasi format
     |
     v
Konversi gambar
     |
     v
Kompresi maksimal 100 KB
     |
     v
Validasi ukuran dan keterbacaan
     |
     v
Simpan file ke Google Drive
     |
     v
Jalankan OCR
     |
     v
Ekstraksi data terstruktur
     |
     v
Tampilkan hasil review
     |
     v
Konfirmasi pengguna
     |
     v
Simpan transaksi
```

### 9.2 Status Scan
* `Pending`
* `Processing`
* `Review`
* `Confirmed`
* `Failed`
* `Cancelled`

### 9.3 Keamanan File
* File disimpan pada folder yang tidak publik.
* Metadata file disimpan di Spreadsheet.
* Backend memeriksa `user_id` sebelum memberikan akses file.
* Ukuran hasil kompresi harus maksimal 100 KB.
* File yang tidak valid ditolak.
* Proses OCR tidak boleh membuat transaksi otomatis tanpa konfirmasi.

---

## 10. LOGO DAN HELPDESK

### 10.1 Upload Logo

Alur:
1. Super Admin memilih upload atau memasukkan URL.
2. Backend memvalidasi sumber.
3. Gambar diunduh melalui proses backend yang aman.
4. Validasi MIME type dan ukuran.
5. Simpan salinan gambar ke Google Drive.
6. Simpan file ID di `Branding_Settings`.
7. Frontend mengambil logo melalui mekanisme akses yang sesuai.

URL eksternal tidak boleh diterima secara bebas tanpa validasi. Hindari URL internal, alamat localhost, private IP, dan endpoint metadata cloud untuk mencegah SSRF.

### 10.2 Help Desk

Data konfigurasi:
* Nomor WhatsApp.
* Teks bantuan.
* Teks pesan awal.
* Logo/gambar.
* Status aktif.

Nomor WhatsApp dinormalisasi ke format internasional sebelum membangun tautan WhatsApp. Frontend menggunakan konfigurasi backend, bukan nomor yang ditulis permanen di source code.

### 10.3 Popup Logo

Klik logo:
* Buka popup informasi.
* Tampilkan teks yang dikelola Super Admin.
* Tempatkan di kiri atas jika ruang tersedia.
* Sesuaikan posisi di perangkat mobile.

---

## 11. BACKUP DAN RESTORE

### 11.1 Jenis Backup
1. Backup Spreadsheet.
2. Backup file Google Drive Smart Scan.
3. Backup konfigurasi sistem.

Ketiganya memiliki identitas proses yang saling berhubungan.

### 11.2 Jadwal
* Harian.
* Mingguan.
* Bulanan.
* Tahunan.

Pengaturan dapat menentukan interval dan waktu pelaksanaan.

### 11.3 Mekanisme
1. Trigger menjalankan backup.
2. Sistem mencatat `backup_start`.
3. Sistem membuat salinan Spreadsheet.
4. Sistem membuat manifest file Smart Scan.
5. Sistem memastikan file yang dibutuhkan dapat ditemukan.
6. Sistem menyimpan hasil di folder backup.
7. Sistem memvalidasi hasil.
8. Sistem mencatat status di `Backup_Logs`.

Backup tidak dinyatakan berhasil jika hanya Spreadsheet yang tersalin sementara file terkait tidak dapat dipulihkan.

### 11.4 Restore

Restore harus:
* Memerlukan permission khusus.
* Memiliki konfirmasi tambahan.
* Mencatat pelaksana.
* Memeriksa konsistensi data.
* Memiliki backup sebelum proses restore.
* Mencegah data lintas pengguna tercampur.

Kebijakan retensi dan penghapusan akun harus berlaku juga terhadap backup.

---

## 12. AUDIT LOG

Setiap operasi penting harus menghasilkan catatan.

Contoh:
```json
{
  "audit_id": "AUD-12345678",
  "user_id": "USR-12345678",
  "action": "transactions.update",
  "module": "transactions",
  "record_id": "TRX-12345678",
  "status": "SUCCESS",
  "created_at": "2026-12-22T09:00:00Z"
}
```

Audit log hanya dapat dilihat oleh role yang memiliki permission. Audit log **tidak boleh** menyimpan:
* Password.
* Token sesi.
* Kode reset.
* Kredensial.
* Data rahasia autentikasi.

---

## 13. KONSISTENSI DAN KONKURENSI DATA

Google Spreadsheet bukan relational database dengan transaksi ACID penuh. Karena itu:
* Gunakan `LockService` untuk operasi yang mengubah saldo atau data terkait.
* Gunakan validasi ID sebelum update.
* Gunakan versi data atau `updated_at` untuk mendeteksi perubahan bersamaan.
* Gunakan batch read/write untuk mengurangi operasi Spreadsheet.
* Hindari menghitung seluruh histori transaksi untuk setiap elemen dashboard jika volume data sudah besar.
* Sediakan mekanisme rekonsiliasi saldo.

Untuk skala pengguna yang meningkat, rancangan harus dievaluasi kembali karena kuota dan batas eksekusi Apps Script serta performa Spreadsheet.

---

## 14. ERROR HANDLING

Kode error standar:

| Kode | Arti |
| :--- | :--- |
| `AUTH_REQUIRED` | Belum login |
| `SESSION_EXPIRED` | Sesi kedaluwarsa |
| `PERMISSION_DENIED` | Tidak memiliki izin |
| `RECORD_NOT_FOUND` | Data tidak ditemukan |
| `VALIDATION_ERROR` | Input tidak valid |
| `DUPLICATE_RECORD` | Data duplikat |
| `FILE_TOO_LARGE` | File melebihi batas |
| `OCR_FAILED` | OCR gagal |
| `BACKUP_FAILED` | Backup gagal |
| `SERVER_ERROR` | Kesalahan backend |

Pesan error harus jelas dan tidak menampilkan informasi sensitif.

---

## 15. PENGUJIAN

### 15.1 Authentication
* Login benar, login salah, akun nonaktif, Remember Me, logout, sesi kedaluwarsa, reset password.

### 15.2 Permission
* User tidak dapat mengakses data user lain, role hanya dapat menjalankan tindakan yang diizinkan, Super Admin dapat mengatur role, pengguna tidak dapat menaikkan hak akses sendiri.

### 15.3 Rekening dan Transaksi
* Tambah/ubah/arsip rekening, pemasukan, pengeluaran, transfer, penyesuaian saldo, edit transaksi, batalkan transaksi.

### 15.4 Smart Scan
* Format gambar didukung, kompresi maksimal 100 KB, file gagal diproses, OCR tidak akurat, duplikasi dokumen, review dan konfirmasi, isolasi file antar pengguna.

### 15.5 Backup
* Backup harian/mingguan/bulanan/tahunan, backup gagal, restore berhasil, restore tidak konsisten, validasi file Drive.

### 15.6 UI
* Mobile, tablet, desktop, Light Mode, Dark Mode, PWA install, navigasi, Help Desk, popup logo.

---

## 16. TAHAP IMPLEMENTASI

* **Fase 1: Fondasi** — Project frontend, Apps Script, database, login, session, role, permission, audit log dasar.
* **Fase 2: Keuangan Dasar** — Rekening, kategori, transaksi, transfer, saldo, dashboard.
* **Fase 3: Perencanaan Keuangan** — Anggaran, tujuan, tabungan, aset, kewajiban, piutang, tagihan, investasi.
* **Fase 4: Smart Scan** — Upload, kompresi, OCR, review, konfirmasi, penyimpanan Drive.
* **Fase 5: Administrasi** — Branding, Help Desk, backup, restore, pengaturan sistem.
* **Fase 6: Finalisasi** — Laporan, PDF, PWA, tema gelap, pengujian, optimasi.

---

## 17. KEPUTUSAN TEKNIS WAJIB

1. Saldo manual menghasilkan transaksi penyesuaian.
2. Rekening dan kategori yang memiliki histori diarsipkan, bukan dihapus permanen.
3. Logo dari URL divalidasi dan disimpan sebagai salinan aman.
4. Backup Spreadsheet dan file Smart Scan harus saling terkait dan diuji pemulihannya.
5. Semua pemeriksaan autentikasi, permission, dan kepemilikan data dilakukan di backend.
6. Semua data pengguna dipisahkan dengan `user_id`.
7. Semua aktivitas penting dicatat dalam `Audit_Logs`.
8. Smart Scan memerlukan konfirmasi sebelum membuat transaksi.
9. Tidak ada pembatasan fitur Free/Premium.
10. Sistem harus responsif dan mendukung PWA.

---

*Akhir Dokumen TDD ArtoKulo — Versi 1.0*