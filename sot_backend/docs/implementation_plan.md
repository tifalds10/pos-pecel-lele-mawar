# Implementation Plan — Backend POS Warung Makan Pecel Lele Mawar Bogor

Pengerjaan backend dibagi ke dalam **5 Phase terstruktur (*Phase-Gated*)**. Setiap perpindahan phase wajib menunggu verifikasi dan persetujuan (*approval*) dari pengguna.

## Arsitektur Folder Backend (`backend/`)
```text
backend/
├── .env
├── .env.example
├── package.json
└── src/
    ├── app.js                     # Konfigurasi Express, CORS, JSON parser, routes, error handler
    ├── server.js                  # Entry point server & graceful shutdown pool DB
    ├── config/
    │   ├── db.js                  # Konfigurasi mysql2/promise connection pool
    │   └── env.js                 # Validasi & ekspor environment variables
    ├── middleware/
    │   ├── authMiddleware.js      # Verifikasi JWT & pembatasan role (requireRole)
    │   ├── errorHandler.js        # Global error handler & 404 Not Found handler
    │   └── validateRequest.js     # Helper validasi payload & parameter
    ├── repositories/              # Layer akses database murni (parameterized SQL only)
    │   ├── userRepository.js
    │   ├── menuRepository.js
    │   ├── transactionRepository.js
    │   ├── expenseRepository.js
    │   ├── reportRepository.js
    │   └── settingRepository.js
    ├── services/                  # Layer logika bisnis, kalkulasi kasir, & transaksi SQL
    │   ├── authService.js
    │   ├── menuService.js
    │   ├── transactionService.js
    │   ├── expenseService.js
    │   ├── reportService.js
    │   └── settingService.js
    ├── controllers/               # Layer HTTP request/response mapping
    │   ├── healthController.js
    │   ├── authController.js
    │   ├── menuController.js
    │   ├── transactionController.js
    │   ├── expenseController.js
    │   ├── reportController.js
    │   └── settingController.js
    ├── routes/
    │   ├── index.js               # Prefix router /api/v1
    │   ├── healthRoutes.js
    │   ├── authRoutes.js
    │   ├── menuRoutes.js
    │   ├── transactionRoutes.js
    │   ├── expenseRoutes.js
    │   ├── reportRoutes.js
    │   └── settingRoutes.js
    └── utils/
        ├── ApiError.js            # Custom HTTP Error class
        ├── responseHelper.js      # Formatter standard envelope { success, message, data, meta }
        └── invoiceGenerator.js    # Generator nomor invoice unik INV-YYYYMMDD-XXX
```

---

## Rincian Tahapan (Phase-Gated)

### Phase 0 — Source of Truth (SOT) & Schema Approval *(Status: Aktif)*
- Menyusun `sot_backend/database/demoData.sql`, `prd.md`, `implementation_plan.md`, `API_SPECH.md`, `agent.md`, dan `EXECUTION_PROMPT_BACKEND_PHASE_1.md`.
- **Gate 0**: User meninjau dan menyetujui seluruh dokumen SOT sebelum pembuatan kode aplikasi backend dimulai.

### Phase 1 — Project Foundation & Database Pool Setup
- Inisialisasi `backend/package.json` (`express`, `mysql2`, `dotenv`, `cors`, `jsonwebtoken`, `bcryptjs`, `morgan`).
- Mengimpor `sot_backend/database/demoData.sql` ke MySQL lokal.
- Membangun `config/env.js`, `config/db.js` (`mysql2/promise` pool), `utils/ApiError.js`, `utils/responseHelper.js`, `middleware/errorHandler.js`, serta endpoint `GET /api/v1/health`.
- **Gate 1**: Endpoint `GET /api/v1/health` mengembalikan status `200 OK` dengan status koneksi database `connected`.

### Phase 2 — Authentication, Role Guard & Store Settings
- Mengimplementasikan login role (`POST /api/v1/auth/login`), profil sesi aktif (`GET /api/v1/auth/me`), middleware JWT (`authMiddleware.js`), dan RBAC (`admin` vs `owner`).
- Mengimplementasikan endpoint pengaturan warung & QRIS (`GET /api/v1/settings` dan `PUT /api/v1/settings`).
- **Gate 2**: Login sebagai `admin` dan `owner` menghasilkan JWT valid; rute khusus `owner` menolak token `admin` dengan status `403 Forbidden`.

### Phase 3 — Master Menu Management & Cashier Atomic Checkout
- Mengimplementasikan CRUD Master Menu (`GET`, `POST`, `PUT`, `DELETE /api/v1/menus`) dengan pembatasan write hanya untuk `owner`.
- Mengimplementasikan transaksi kasir atomik (`POST /api/v1/transactions`) lengkap dengan validasi harga dari database, perhitungan kembalian, penyimpanan `transactions` + `transaction_items` dalam transaksi SQL, serta endpoint riwayat & detail struk (`GET /api/v1/transactions`, `GET /api/v1/transactions/:id`).
- **Gate 3**: Checkout multi-item tersimpan konsisten di kedua tabel dan rollback otomatis jika terjadi kegagalan input.

### Phase 4 — Operational Expenses & Financial Reporting
- Mengimplementasikan CRUD Pengeluaran (`GET`, `POST`, `PUT`, `DELETE /api/v1/expenses`) khusus `owner`.
- Mengimplementasikan agregasi laporan keuangan (`GET /api/v1/reports/summary`) yang menghitung total omzet, rincian Tunai vs QRIS, total pengeluaran, laba bersih, dan menu terlaris.
- **Gate 4**: Angka laba bersih dan agregasi menu terlaris sesuai 100% dengan kalkulasi manual data seed.

### Phase 5 — Final Integration Verification & Frontend Cutover Readiness
- Pengujian menyeluruh seluruh endpoint dengan skenario sukses & gagal (*negative test cases*).
- Penyusunan panduan konfigurasi `VITE_API_BASE_URL` pada frontend agar siap bermigrasi dari `localStorage` ke REST API backend.
- **Gate 5**: Seluruh checklist verifikasi lulus dan backend siap digunakan.
