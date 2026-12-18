# Product Requirements Document (PRD) — Backend POS Warung Makan Pecel Lele Mawar Bogor

## 1. Product Vision
Membangun layanan REST API backend yang cepat, aman, dan terstruktur untuk menggantikan penyimpanan sementara (`localStorage`) pada aplikasi frontend **Point of Sale (POS) Warung Makan Pecel Lele Mawar Bogor** menjadi sistem basis data relasional terpusat (MySQL 8+) dengan integritas transaksi penuh.

## 2. Problem Statement
Saat ini aplikasi POS berjalan secara *front-end only* menggunakan `localStorage` browser:
- Data transaksi kasir, menu, dan pengeluaran tidak tersinkronisasi antarperangkat (misalnya antara HP kasir Admin dan perangkat Owner).
- Riwayat transaksi rentan hilang apabila *cache* browser dibersihkan.
- Rekapitulasi laba bersih harian/bulanan belum dapat diaudit secara persisten dari server.

## 3. Goals & Non-Goals
### Goals
1. Menyediakan REST API (`/api/v1/*`) berbasis **Express.js** dan **`mysql2/promise`** (tanpa ORM) yang 100% kompatibel dengan kontrak data frontend.
2. Menerapkan otentikasi berbasis peran (**RBAC**: `admin` untuk operasional kasir dan `owner` untuk akses penuh seluruh modul).
3. Menjamin konsistensi penyimpanan transaksi multi-item melalui mekanisme **SQL ACID Transaction (`BEGIN`, `COMMIT`, `ROLLBACK`)**.
4. Menyediakan agregasi laporan keuangan (Total Omzet, Total Pengeluaran, Laba Bersih, dan Menu Terlaris) secara *real-time*.

### Non-Goals
1. Integrasi *payment gateway* otomatis/webhook bank real-time (pembayaran QRIS tetap menggunakan verifikasi konfirmasi kasir terhadap QRIS statis warung).
2. Manajemen multi-cabang/franchise (sistem difokuskan untuk operasional tunggal Warung Makan Pecel Lele Mawar Bogor).
3. Penggunaan ORM seperti Sequelize, Prisma, atau TypeORM.

## 4. Target Consumer & Actor
| Actor | Role Code | Hak Akses & Kebutuhan Utama |
| :--- | :--- | :--- |
| **Admin (Kasir)** | `admin` | Login sebagai Admin, melihat katalog menu tersedia, memproses pesanan keranjang (Tunai/QRIS), menghitung kembalian, dan melihat struk transaksi. |
| **Owner (Pemilik)** | `owner` | Seluruh akses Admin ditambah CRUD Master Menu (`Kelola Menu`), pencatatan operasional harian (`Pengeluaran`), akses penuh `Laporan Keuangan` & riwayat transaksi, serta pembaruan pengaturan toko/QRIS. |

## 5. Database Schema Overview
Mengacu langsung pada `sot_backend/database/demoData.sql`:
1. **`users`**: Menyimpan akun operasional (`admin` dan `owner`), kode pengguna, hash PIN/password, serta status aktif.
2. **`menu_items`**: Menyimpan katalog menu (`Pecel Lele`, `Pecel Ayam`, `Soto Ayam`, `Es Teh Manis`, dll.) beserta kategori (`Makanan`, `Minuman`, `Tambahan`), harga satuan, flag favorit, dan status ketersediaan.
3. **`transactions`**: Menyimpan header transaksi penjualan (`invoice_number`, metode bayar `Tunai`/`QRIS`, jenis pesanan `Dine-In`/`Takeaway`, total tagihan, uang diterima, kembalian, dan referensi kasir).
4. **`transaction_items`**: Menyimpan detail item tiap transaksi dengan *price & name snapshot* agar histori struk tetap akurat meski harga master menu berubah di kemudian hari.
5. **`expenses`**: Menyimpan catatan biaya operasional harian (`Bahan Baku`, `Gas & Listrik`, `Kemasan`, `Operasional Lainnya`).
6. **`store_settings`**: Menyimpan konfigurasi profil warung, footer struk, dan path gambar QRIS.

## 6. Functional Requirements
- **FR-01 — Health Check & Service Readiness**: Sistem menyediakan endpoint publik `GET /api/v1/health` untuk memverifikasi status server Express dan konektivitas pool MySQL.
- **FR-02 — Role-Based Authentication**: Pengguna dapat masuk berdasarkan peran (`admin` / `owner`) dan memperoleh token JWT (`Bearer`) beserta profil sesi aktif.
- **FR-03 — Katalog Menu & Pencarian**: Mendukung pengambilan daftar menu dengan filter kategori (`Semua`, `Makanan`, `Minuman`, `Tambahan`), pencarian nama menu, dan filter status tersedia.
- **FR-04 — Manajemen Menu (Owner Only)**: Owner dapat menambah menu baru, mengubah harga/kategori/status favorit/ketersediaan, serta menghapus menu.
- **FR-05 — Pemrosesan Transaksi Kasir (Atomic Checkout)**: Sistem memvalidasi item keranjang, menghitung ulang subtotal & kembalian di sisi server, membuat nomor invoice unik otomatis (`INV-YYYYMMDD-XXX`), dan menyimpan header beserta detail item dalam satu transaksi database atomik.
- **FR-06 — Riwayat Transaksi & Detail Struk**: Menampilkan daftar transaksi berdasarkan rentang tanggal atau metode pembayaran beserta detail item untuk keperluan cetak ulang/tinjau struk.
- **FR-07 — Pencatatan & Manajemen Pengeluaran (Owner Only)**: Owner dapat mencatat, memperbarui, melihat daftar, dan menghapus pengeluaran operasional harian warung.
- **FR-08 — Dashboard & Laporan Keuangan (Owner Only)**: Menyajikan ringkasan total pemasukan (tunai vs QRIS), total pengeluaran, laba bersih (`Omzet - Pengeluaran`), jumlah transaksi, dan daftar menu terlaris berdasarkan periode tanggal.
- **FR-09 — Pengaturan Toko & QRIS**: Mengambil dan memperbarui informasi struk warung serta aset gambar QRIS.

## 7. Non-Functional Requirements
1. **Keamanan Query (SQL Injection Prevention)**: 100% query database wajib menggunakan *parameterized queries* (`?` placeholders) melalui `mysql2/promise`. Dilarang keras melakukan konkatenasi string input pengguna ke dalam query SQL.
2. **Integritas Transaksi**: Proses checkout kasir wajib menggunakan koneksi dedicated dari pool (`pool.getConnection()`) dengan blok `try { await conn.beginTransaction(); ... await conn.commit(); } catch (err) { await conn.rollback(); throw err; } finally { conn.release(); }`.
3. **Standardisasi Response Envelope**: Seluruh endpoint wajib mengembalikan struktur JSON seragam `{ success, message, data, meta }`.
4. **Centralized Error Handling**: Seluruh error validasi, otentikasi, otorisasi, dan database ditangani terpusat melalui global error middleware dengan kode status HTTP semantik (`200`, `201`, `400`, `401`, `403`, `404`, `422`, `500`).
5. **Performa**: Menggunakan *connection pooling* MySQL (`connectionLimit: 10`) dan indexing pada kolom tanggal transaksi, tanggal pengeluaran, serta kategori menu.
