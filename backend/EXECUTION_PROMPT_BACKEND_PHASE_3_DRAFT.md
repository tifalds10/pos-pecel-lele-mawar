# DRAFT — Execution Prompt Backend Phase 3

> **Status: DRAFT untuk ditinjau dan disetujui pengguna.**
> Dokumen ini disusun dari SOT backend yang dipulihkan dari arsip proyek. Ini
> bukan Execution Prompt Phase 3 asli dan belum memberi persetujuan untuk mulai
> implementasi.

## Tujuan Phase

Implementasikan **Master Menu Management & Cashier Atomic Checkout** pada
backend POS Warung Makan Pecel Lele Mawar Bogor. Kerjakan hanya scope Phase 3
berikut:

1. CRUD menu di `/api/v1/menus`.
2. Checkout transaksi atomik dan riwayat/struk di `/api/v1/transactions`.

Berhenti setelah seluruh Gate 3 terverifikasi. Jangan mengimplementasikan
Phase 4 (pengeluaran dan laporan), Phase 5, atau mengubah frontend.

## Acuan Wajib

Baca dan patuhi:

- `../sot_backend/agent.md`
- `../sot_backend/database/demoData.sql`
- `../sot_backend/docs/API_SPECH.md`
- `../sot_backend/docs/prd.md`
- `../sot_backend/docs/implementation_plan.md`
- Kode backend yang sudah ada, khususnya auth middleware, response helper,
  error handler, konfigurasi database, dan implementasi Phase 2.

Prioritas keputusan teknis mengikuti urutan Source of Truth pada `agent.md`.
Jangan mengubah kolom atau isi dokumen SOT. Gunakan Express, `mysql2/promise`,
dan SQL native berparameter; dilarang memakai ORM/query builder.

## Batasan dan Aturan Implementasi

- Pertahankan implementasi Phase 1 dan Phase 2. Gunakan kembali JWT middleware,
  `requireRole`, `ApiError`, dan response helper yang ada; jangan menyalin atau
  mengganti perilakunya kecuali ada bug yang langsung menghalangi Phase 3.
- Pertahankan pemisahan layer:
  `routes -> controllers -> services -> repositories -> MySQL`.
- Hanya repository yang boleh mengakses pool/koneksi dan menjalankan SQL.
  Semua nilai dinamis memakai placeholder `?` dengan array parameter.
- Harga dan total checkout harus dihitung dari data `menu_items` di database,
  bukan dari harga yang dikirim client.
- Write ke `transactions` dan `transaction_items` wajib memakai satu koneksi
  dedicated dan transaksi `beginTransaction`/`commit`/`rollback`; koneksi
  selalu dilepas di `finally`.
- Pertahankan envelope `{ success, message, data, meta }` untuk semua respons.
- Gunakan kolom dan enum persis seperti `demoData.sql`. Detail historis memakai
  `menu_name_snapshot` dan `unit_price_snapshot`; jangan mengandalkan nilai
  menu yang dapat berubah.
- Jangan menghapus, mengubah, atau mereset data seed produksi saat pengujian.
  Bersihkan hanya record uji yang dibuat oleh pengujian.

## Endpoint yang Harus Dibangun

### Master Menu

Semua endpoint memerlukan Bearer token.

- `GET /api/v1/menus` — role `admin` dan `owner`.
  - Mendukung query opsional `category`, `search`, dan `available_only`.
  - `category` menerima `Semua`, `Makanan`, `Minuman`, atau `Tambahan`.
  - Balas `200`, message `Daftar menu berhasil diambil`, array menu dengan
    field kontrak SOT, dan `meta: { total }`.
- `POST /api/v1/menus` — role `owner` saja.
  - Menerima `menu_name`, `category_name`, `description_text`, `unit_price`,
    `image_url`, `is_favorite`, dan `is_available` sesuai kontrak API.
  - Buat `menu_code` unik mengikuti pola data seed `MNU-###`; jangan menerima
    nilai harga/kode hasil generate yang tidak ditentukan sebagai otoritas dari
    client.
  - Balas `201`, message `Menu baru berhasil ditambahkan`, dan objek menu.
- `PUT /api/v1/menus/:id` — role `owner` saja.
  - Perbarui field yang didukung oleh kontrak SOT, validasi input dan ID,
    balas `200` dengan objek menu terbaru; balas `404` bila menu tidak ada.
- `DELETE /api/v1/menus/:id` — role `owner` saja.
  - Balas `200` dengan `{ id }`; balas `404` bila menu tidak ada.
  - Pertahankan semantik foreign key SOT yang membuat referensi menu historis
    menjadi `NULL` sementara snapshot transaksi tetap ada.

Gunakan bentuk objek menu kontrak SOT, termasuk `id`, `menu_code`,
`menu_name`, `category_name`, `description_text`, `unit_price`, `image_url`,
`is_favorite`, dan `is_available`.

### Checkout, Riwayat, dan Detail Transaksi

Semua endpoint memerlukan Bearer token role `admin` atau `owner`.

- `POST /api/v1/transactions`
  - Terima field `customer_label`, `order_type`, `payment_method`,
    `discount_amount`, `cash_received`, `notes_text`, serta `items`.
  - Setiap item menerima `menu_item_id`, `quantity_value`, dan `item_note`.
  - Validasi payload, enum sesuai schema, jumlah item/kuantitas, ketersediaan
    menu, dan aturan pembayaran. Gunakan `422` untuk pelanggaran aturan bisnis
    seperti pembayaran tunai yang kurang; gunakan kode error terstruktur.
  - Ambil harga/nama menu dari database. Hitung subtotal, total, line total,
    dan kembalian di server; jangan percaya nilai harga atau total client.
  - Hasilkan invoice unik mengikuti `INV-YYYYMMDD-XXX`, termasuk saat ada
    request bersamaan dan transaksi yang sudah ada.
  - Simpan header dan seluruh detail snapshot dalam satu transaksi ACID.
  - Balas `201`, message `Transaksi pembayaran berhasil diproses`, dengan
    bentuk objek transaksi dan items sesuai contoh di API_SPECH.
- `GET /api/v1/transactions`
  - Mendukung filter opsional `start_date`, `end_date`, dan `payment_method`.
  - Balas `200` dengan daftar ringkasan transaksi dan
    `meta: { total, total_revenue }`.
- `GET /api/v1/transactions/:id`
  - Balas `200` dengan detail transaksi dan item snapshot sesuai kontrak.
  - Balas `404` bila transaksi tidak ditemukan.

## Struktur File yang Diperkirakan

Tambah file:

- `src/repositories/menuRepository.js`
- `src/repositories/transactionRepository.js`
- `src/services/menuService.js`
- `src/services/transactionService.js`
- `src/controllers/menuController.js`
- `src/controllers/transactionController.js`
- `src/routes/menuRoutes.js`
- `src/routes/transactionRoutes.js`
- `src/utils/invoiceGenerator.js`

Ubah hanya untuk mendaftarkan route Phase 3:

- `src/routes/index.js`

Tambahkan file pengujian hanya bila sesuai pola tooling test yang tersedia.
Jangan mengubah `frontend/`, SOT, `.env`, konfigurasi Phase 2, atau dependency
tanpa kebutuhan yang dibuktikan oleh implementasi dan persetujuan pengguna.

## Tahap Kerja dan Verifikasi

Kerjakan berurutan dan validasi setiap tahap sebelum lanjut:

1. **Menu repository/service/controller/routes**
   - Uji baca dan filter katalog, CRUD owner, respons 404/validasi, serta akses
     admin yang hanya boleh membaca.
2. **Transaksi repository/service/controller/routes dan invoice generator**
   - Uji checkout multi-item dengan harga database, kalkulasi subtotal/total/
     kembalian, penyimpanan header/detail, riwayat dan detail struk.
   - Uji input gagal dan pastikan rollback meninggalkan jumlah row pada kedua
     tabel tidak berubah.
3. **Verifikasi akhir Gate 3**
   - Jalankan pemeriksaan sintaks/build/test yang tersedia.
   - Uji response envelope, role guard, parameterized SQL, dan invoice unik.
   - Pastikan data seed asli tetap ada dan record uji dibersihkan.
   - Laporkan PASS/FAIL per pengujian.

## Gate 3 — Stop Condition

Gate 3 hanya PASS bila checkout multi-item berhasil menyimpan data konsisten ke
`transactions` dan `transaction_items`, kegagalan checkout membatalkan seluruh
write, endpoint menu/transaksi sesuai kontrak SOT, dan tes terkait lulus.

Setelah melaporkan hasil Gate 3, **berhenti dan tunggu persetujuan eksplisit
pengguna**. Jangan mulai Phase 4 atau Phase 5.
