# Execution Prompt — Backend Phase 1: Project Foundation & Database Pool Setup

Gunakan prompt ini untuk mengeksekusi **Phase 1** pengembangan backend POS Warung Makan Pecel Lele Mawar Bogor.

---

## Instruksi Eksekusi untuk Agent

Kamu bertugas membangun **Phase 1 (Project Foundation & Database Pool Setup)** untuk backend **POS Warung Makan Pecel Lele Mawar Bogor**.

### 1. Referensi Wajib (Baca Terlebih Dahulu)
Sebelum menulis baris kode apa pun, baca dan patuhi seluruh aturan pada:
- `../sot_backend/agent.md`
- `../sot_backend/database/demoData.sql`
- `../sot_backend/docs/prd.md`
- `../sot_backend/docs/implementation_plan.md`
- `../sot_backend/docs/API_SPECH.md`

### 2. Inspect Workspace
- Periksa struktur direktori root `../` dan folder `../backend/` yang saat ini ada.
- Pastikan tidak merusak file apa pun di dalam folder `../frontend/`.

### 3. Ruang Lingkup Pekerjaan Phase 1
Bangun fondasi aplikasi backend di dalam folder `../backend/` dengan komponen berikut:
1. **`backend/package.json`**:
   - Konfigurasi module (`"type": "module"` atau CommonJS yang konsisten di seluruh file).
   - Install dependencies wajib: `express`, `mysql2`, `dotenv`, `cors`, `jsonwebtoken`, `bcryptjs`, `morgan`.
   - Tambahkan script `"start": "node src/server.js"` dan `"dev": "node --watch src/server.js"`.
2. **`backend/.env.example` & `backend/.env`**:
   - Variabel: `PORT=5000`, `NODE_ENV=development`, `DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASSWORD=`, `DB_NAME=pos_pecel_lele_mawar`, `JWT_SECRET=rahasia_pos_mawar_bogor_2026`, `JWT_EXPIRES_IN=1d`, `CORS_ORIGIN=http://localhost:5173`.
3. **Core Infrastructure (`backend/src/`)**:
   - `src/config/env.js`: Memuat dan memvalidasi environment variables.
   - `src/config/db.js`: Membuat connection pool `mysql2/promise` (`waitForConnections: true`, `connectionLimit: 10`, `decimalNumbers: true`) beserta fungsi helper `testDatabaseConnection()`.
   - `src/utils/ApiError.js`: Custom error class untuk status HTTP dan kode error terstruktur.
   - `src/utils/responseHelper.js`: Helper `sendSuccess(res, { statusCode, message, data, meta })` dan `sendError(res, { statusCode, message, meta })`.
   - `src/middleware/errorHandler.js`: Handler `notFoundHandler` (404) dan `globalErrorHandler` yang mengembalikan format standard response envelope.
4. **Health Check Endpoint**:
   - `src/controllers/healthController.js`
   - `src/routes/healthRoutes.js`
   - `src/routes/index.js` (mendaftarkan `/health` di bawah `/api/v1`)
   - `src/app.js` & `src/server.js`
   - Endpoint `GET /api/v1/health` wajib menjalankan query ringan (`SELECT 1`) ke MySQL pool untuk memastikan status `database: "connected"` sesuai spesifikasi di `API_SPECH.md`.

### 4. Checklist Verifikasi Phase 1 (Wajib Dijalankan)
Sebelum menyelesaikan Phase 1, pastikan:
- [ ] Database `pos_pecel_lele_mawar` beserta tabel dan seed data dari `sot_backend/database/demoData.sql` siap/terimpor tanpa error syntax SQL.
- [ ] Server Express berjalan lancar di `http://localhost:5000` tanpa error runtime.
- [ ] Pengujian request `GET http://localhost:5000/api/v1/health` mengembalikan HTTP `200 OK` dengan body:
  ```json
  {
    "success": true,
    "message": "POS Backend Service is healthy",
    "data": {
      "service": "pos-pecel-lele-mawar-api",
      "database": "connected",
      "timestamp": "..."
    },
    "meta": null
  }
  ```
- [ ] Request ke rute tidak dikenal (misal `GET /api/v1/unknown`) mengembalikan HTTP `404` dengan envelope JSON standar.

### 5. Stop Condition (Phase Gate)
- **DILARANG** menulis kode untuk Phase 2 (Auth, Login, JWT Middleware, Settings) maupun Phase 3+ pada eksekusi ini.
- Setelah seluruh checklist di atas terverifikasi, tampilkan ringkasan hasil pengujian `GET /api/v1/health` dan **berhenti menunggu konfirmasi/approval pengguna** untuk masuk ke Phase 2.
