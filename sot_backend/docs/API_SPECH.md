# REST API Specification — POS Warung Makan Pecel Lele Mawar Bogor

- **Base URL**: `http://localhost:5000/api/v1`
- **Content-Type**: `application/json`
- **Authentication**: `Authorization: Bearer <jwt_token>`

---

## 1. Standard Response Envelope
Seluruh endpoint menggunakan struktur JSON seragam berikut:

### Success Response
```json
{
  "success": true,
  "message": "Data menu berhasil diambil",
  "data": {},
  "meta": null
}
```

### Error Response
```json
{
  "success": false,
  "message": "Nominal pembayaran tunai kurang dari total tagihan",
  "data": null,
  "meta": {
    "errorCode": "INSUFFICIENT_PAYMENT",
    "details": []
  }
}
```

## 2. HTTP Status Codes
| Code | Meaning | Penggunaan |
| :--- | :--- | :--- |
| `200` | OK | Permintaan GET, PUT, atau Login berhasil |
| `201` | Created | Pembuatan data baru (Menu, Transaksi, Pengeluaran) berhasil |
| `400` | Bad Request | Format JSON rusak atau parameter tidak valid |
| `401` | Unauthorized | Token JWT tidak ada, tidak valid, atau kedaluwarsa |
| `403` | Forbidden | Role `admin` mencoba mengakses fitur khusus `owner` |
| `404` | Not Found | Resource (menu, transaksi, pengeluaran) atau rute tidak ditemukan |
| `422` | Unprocessable Entity | Pelanggaran aturan bisnis (misal uang tunai < total belanja) |
| `500` | Internal Server Error | Kegagalan tak terduga pada server atau database |

---

## 3. Endpoints Specification

### 3.1 Health Check
#### `GET /api/v1/health` *(Public)*
Memeriksa kesehatan server dan koneksi MySQL pool.
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "POS Backend Service is healthy",
  "data": {
    "service": "pos-pecel-lele-mawar-api",
    "database": "connected",
    "timestamp": "2026-12-04T06:46:00.000Z"
  },
  "meta": null
}
```

---

### 3.2 Authentication & Session
#### `POST /api/v1/auth/login` *(Public)*
Masuk ke sistem berdasarkan peran (`admin` atau `owner`).
- **Request Body**:
```json
{
  "role_name": "admin",
  "pin": "1234"
}
```
*(Catatan: Jika mode prototype tanpa PIN diaktifkan pada konfigurasi server, `pin` bersifat opsional).*
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Login berhasil sebagai Admin",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "user_code": "USR-ADM-01",
      "full_name": "Admin Kasir",
      "role_name": "admin"
    }
  },
  "meta": null
}
```

#### `GET /api/v1/auth/me` *(Bearer: `admin`, `owner`)*
Mengambil profil pengguna yang sedang login.
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Profil sesi aktif berhasil diambil",
  "data": {
    "id": 2,
    "user_code": "USR-OWN-01",
    "full_name": "Owner Warung Mawar",
    "role_name": "owner"
  },
  "meta": null
}
```

---

### 3.3 Master Menu (`Kelola Menu`)
#### `GET /api/v1/menus` *(Bearer: `admin`, `owner`)*
Mengambil daftar katalog menu.
- **Query Params**: `?category=Makanan&search=lele&available_only=true`
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Daftar menu berhasil diambil",
  "data": [
    {
      "id": 1,
      "menu_code": "MNU-001",
      "menu_name": "Pecel Lele",
      "category_name": "Makanan",
      "description_text": "Sambal, lalapan, nasi",
      "unit_price": 18000,
      "image_url": "/images/pecel-lele.jpg",
      "is_favorite": 1,
      "is_available": 1
    }
  ],
  "meta": {
    "total": 9
  }
}
```

#### `POST /api/v1/menus` *(Bearer: `owner`)*
Menambahkan menu baru ke katalog.
- **Request Body**:
```json
{
  "menu_name": "Bebek Goreng Kremes",
  "category_name": "Makanan",
  "description_text": "Bebek ungkep bumbu rempah, sambal, lalapan, nasi",
  "unit_price": 28000,
  "image_url": "/images/bebek-goreng.jpg",
  "is_favorite": 0,
  "is_available": 1
}
```
- **Response `201 Created`**:
```json
{
  "success": true,
  "message": "Menu baru berhasil ditambahkan",
  "data": {
    "id": 10,
    "menu_code": "MNU-010",
    "menu_name": "Bebek Goreng Kremes",
    "category_name": "Makanan",
    "description_text": "Bebek ungkep bumbu rempah, sambal, lalapan, nasi",
    "unit_price": 28000,
    "image_url": "/images/bebek-goreng.jpg",
    "is_favorite": 0,
    "is_available": 1
  },
  "meta": null
}
```

#### `PUT /api/v1/menus/:id` *(Bearer: `owner`)*
Memperbarui informasi harga, kategori, favorit, atau ketersediaan menu.
- **Request Body**:
```json
{
  "menu_name": "Pecel Lele",
  "category_name": "Makanan",
  "description_text": "Sambal terasi segar, lalapan, nasi hangat",
  "unit_price": 19000,
  "is_favorite": 1,
  "is_available": 1
}
```
- **Response `200 OK`**: Mengembalikan objek menu yang telah diperbarui.

#### `DELETE /api/v1/menus/:id` *(Bearer: `owner`)*
Menghapus menu dari katalog.
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Menu berhasil dihapus",
  "data": {
    "id": 10
  },
  "meta": null
}
```

---

### 3.4 Transaksi Penjualan (`Kasir` & `Struk`)
#### `POST /api/v1/transactions` *(Bearer: `admin`, `owner`)*
Memproses pembayaran keranjang kasir dan menerbitkan struk transaksi secara atomik.
- **Request Body**:
```json
{
  "customer_label": "Meja 01",
  "order_type": "Dine-In",
  "payment_method": "Tunai",
  "discount_amount": 0,
  "cash_received": 50000,
  "notes_text": "Sambal dipisah",
  "items": [
    {
      "menu_item_id": 1,
      "quantity_value": 2,
      "item_note": "Sambal pedas"
    },
    {
      "menu_item_id": 8,
      "quantity_value": 1,
      "item_note": null
    }
  ]
}
```
- **Response `201 Created`**:
```json
{
  "success": true,
  "message": "Transaksi pembayaran berhasil diproses",
  "data": {
    "id": 1,
    "invoice_number": "INV-20261204-001",
    "cashier_name": "Admin Kasir",
    "customer_label": "Meja 01",
    "order_type": "Dine-In",
    "payment_method": "Tunai",
    "payment_status": "PAID",
    "subtotal_amount": 41000,
    "discount_amount": 0,
    "total_amount": 41000,
    "cash_received": 50000,
    "change_amount": 9000,
    "notes_text": "Sambal dipisah",
    "transaction_date": "2026-12-04T05:15:00.000Z",
    "items": [
      {
        "id": 1,
        "menu_item_id": 1,
        "menu_name_snapshot": "Pecel Lele",
        "unit_price_snapshot": 18000,
        "quantity_value": 2,
        "line_total": 36000,
        "item_note": "Sambal pedas"
      },
      {
        "id": 2,
        "menu_item_id": 8,
        "menu_name_snapshot": "Es Teh Manis",
        "unit_price_snapshot": 5000,
        "quantity_value": 1,
        "line_total": 5000,
        "item_note": null
      }
    ]
  },
  "meta": null
}
```

#### `GET /api/v1/transactions` *(Bearer: `admin`, `owner`)*
Mengambil riwayat transaksi dengan filter opsional.
- **Query Params**: `?start_date=2026-12-01&end_date=2026-12-04&payment_method=QRIS`
- **Response `200 OK`**: Mengembalikan array ringkasan transaksi beserta `meta: { total, total_revenue }`.

#### `GET /api/v1/transactions/:id` *(Bearer: `admin`, `owner`)*
Mengambil detail lengkap satu transaksi beserta itemnya untuk tampilan struk.
- **Response `200 OK`**: Struktur identik dengan objek `data` pada `POST /api/v1/transactions`.

---

### 3.5 Pengeluaran Operasional (`Pengeluaran`)
#### `GET /api/v1/expenses` *(Bearer: `owner`)*
Mengambil daftar catatan pengeluaran harian warung.
- **Query Params**: `?start_date=2026-12-01&end_date=2026-12-04&category=Bahan Baku`
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Daftar pengeluaran berhasil diambil",
  "data": [
    {
      "id": 1,
      "expense_code": "EXP-20261204-001",
      "expense_title": "Belanja Lele Segar 5 Kg & Ayam Potong",
      "expense_category": "Bahan Baku",
      "expense_amount": 185000,
      "expense_date": "2026-12-04",
      "notes_text": "Pasar Kebon Kembang Bogor"
    }
  ],
  "meta": {
    "total": 4,
    "total_expense": 270000
  }
}
```

#### `POST /api/v1/expenses` *(Bearer: `owner`)*
Mencatat pengeluaran operasional baru.
- **Request Body**:
```json
{
  "expense_title": "Beli Minyak Goreng 2 Liter",
  "expense_category": "Bahan Baku",
  "expense_amount": 36000,
  "expense_date": "2026-12-04",
  "notes_text": "Warung sembako depan"
}
```
- **Response `201 Created`**: Mengembalikan objek pengeluaran yang baru tersimpan.

#### `PUT /api/v1/expenses/:id` & `DELETE /api/v1/expenses/:id` *(Bearer: `owner`)*
Memperbarui atau menghapus data pengeluaran tertentu.

---

### 3.6 Laporan Keuangan (`Laporan`)
#### `GET /api/v1/reports/summary` *(Bearer: `owner`)*
Menghasilkan ringkasan performa keuangan warung berdasarkan rentang tanggal.
- **Query Params**: `?start_date=2026-12-04&end_date=2026-12-04`
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Ringkasan laporan keuangan berhasil dimuat",
  "data": {
    "period": {
      "start_date": "2026-12-04",
      "end_date": "2026-12-04"
    },
    "financials": {
      "total_revenue": 114000,
      "cash_revenue": 67000,
      "qris_revenue": 47000,
      "total_expense": 270000,
      "net_profit": -156000,
      "total_transactions": 3
    },
    "top_selling_menus": [
      {
        "menu_item_id": 1,
        "menu_name": "Pecel Lele",
        "total_qty": 2,
        "total_sales": 36000
      },
      {
        "menu_item_id": 2,
        "menu_name": "Pecel Ayam",
        "total_qty": 2,
        "total_sales": 42000
      }
    ]
  },
  "meta": null
}
```

---

### 3.7 Pengaturan Toko & QRIS
#### `GET /api/v1/settings` *(Bearer: `admin`, `owner`)*
Mengambil informasi profil warung, footer struk, dan URL gambar QRIS.

#### `PUT /api/v1/settings` *(Bearer: `owner`)*
Memperbarui pengaturan warung (nama, alamat, footer struk, atau URL QRIS).
