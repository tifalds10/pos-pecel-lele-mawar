# Backend Engineering Agent Contract — POS Warung Makan Pecel Lele Mawar Bogor

## 1. Project Identity
- **Project Name**: Sistem Informasi Point of Sale (POS) Warung Makan Pecel Lele Mawar Bogor — Backend REST API
- **Runtime & Framework**: Node.js + Express.js
- **Database Driver**: MySQL 8+ menggunakan `mysql2/promise` (**Native SQL / Raw Parameterized Queries**)
- **Architecture Style**: Layered Modular Architecture (`routes -> controllers -> services -> repositories -> MySQL`)

## 2. Urutan Prioritas Source of Truth (SOT)
Setiap keputusan teknis, penamaan tabel/kolom, dan struktur JSON wajib merujuk berdasarkan hierarki berikut:
1. `sot_backend/database/demoData.sql` (Sumber kebenaran absolut untuk struktur tabel, tipe data, constraint, dan seed data).
2. `sot_backend/docs/API_SPECH.md` (Kontrak endpoint, HTTP status code, payload request, dan response envelope).
3. `sot_backend/docs/prd.md` (Aturan bisnis, role permissions `admin` vs `owner`, dan kebutuhan fungsional/non-fungsional).
4. `sot_backend/docs/implementation_plan.md` (Struktur folder dan batasan scope tiap phase).
5. Kode frontend pada `frontend/src/*` (Referensi integrasi UI).

## 3. Aturan Wajib (Mandatory Rules)
1. **Strict Parameterized Queries**: Seluruh query SQL pada layer `repositories/` wajib menggunakan tanda tanya placeholder (`?`) dan array parameter pada `pool.execute()` atau `conn.execute()`.
2. **Strict Layer Separation**:
   - `routes/`: Hanya mendefinisikan endpoint URL, middleware auth/role, dan meneruskan ke controller.
   - `controllers/`: Hanya membaca `req.params`, `req.query`, `req.body`, `req.user`, memanggil service, dan mengirim response via `responseHelper`. Dilarang menulis logika bisnis atau query SQL di controller.
   - `services/`: Menangani seluruh aturan bisnis, validasi domain, kalkulasi harga/kembalian, dan orkestrasi transaksi SQL.
   - `repositories/`: Satu-satunya layer yang diperbolehkan memanggil `db` pool dan mengeksekusi query SQL.
3. **ACID Transaction untuk Multi-Table Write**: Setiap operasi yang menulis ke lebih dari satu tabel (khususnya `POST /api/v1/transactions` yang menulis ke `transactions` dan `transaction_items`) wajib dibungkus dalam `beginTransaction()`, `commit()`, dan `rollback()`.
4. **Server-Side Price & Total Authority**: Harga satuan menu saat checkout wajib diambil dari tabel `menu_items` di database, bukan mempercayai harga dari payload frontend.
5. **Uniform Response Envelope**: Setiap respons API wajib menggunakan format `{ success, message, data, meta }`.
6. **Phase-Gated Execution**: Agent wajib berhenti tepat setelah menyelesaikan satu phase, menjalankan verifikasi checklist phase tersebut, dan menunggu konfirmasi eksplisit user sebelum lanjut ke phase berikutnya.

## 4. Larangan Keras (Hard Prohibitions)
- **DILARANG** menggunakan ORM atau Query Builder apa pun (Sequelize, Prisma, TypeORM, Knex, Mongoose, dll.).
- **DILARANG** melakukan string concatenation atau template literal interpolation untuk nilai input user di dalam query SQL (contoh terlarang: `` `SELECT * FROM menu_items WHERE id = ${id}` ``).
- **DILARANG** melompati phase atau menulis file kode untuk phase berikutnya sebelum phase aktif selesai diverifikasi dan disetujui.
- **DILARANG** mengubah nama kolom SQL yang sudah ditetapkan di `sot_backend/database/demoData.sql` tanpa memperbarui SOT terlebih dahulu.
