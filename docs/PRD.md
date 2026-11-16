# PHASE 1: PRODUCT REQUIREMENTS DOCUMENT (PRD)
*Sistem Informasi POS Web (Metode Prototyping) - Warung Makan Pecel Lele Mawar Bogor*

## 1. Ringkasan Eksekutif
Membangun sistem Point of Sale (POS) berbasis web menggunakan pendekatan Prototyping. Sistem ini dirancang spesifik untuk mempercepat alur pelayanan pelanggan dan memusatkan pencatatan transaksi serta pengeluaran harian, dengan antarmuka yang dioptimalkan untuk operasional kasir berbasis perangkat mobile.

## 2. Spesifikasi Teknologi & Tema Visual
*   **Tech Stack:** React, Vite (untuk HMR dan build yang ringan/cepat), dan Node.js.
*   **Tema UI/UX:** SaaS Modern & Futuristik (Clean & Minimalist).
*   **Palet Warna:** 
    *   *Background:* Putih & Abu-abu terang (memberikan kesan lega dan terstruktur).
    *   *Aksen Utama:* Hijau (memberikan kenyamanan visual agar mata tidak cepat lelah saat menginput banyak pesanan).
    *   *Call-to-Action (CTA):* Oranye Vibrant (memastikan tombol krusial seperti "Bayar", "Cetak", atau "Simpan" sangat menonjol).

## 3. Rincian Fitur & Modul (Scope of Work)
*   **Modul 1 - Login & Otorisasi:** Autentikasi pengguna berbasis role (Owner vs Kasir) untuk membatasi akses pada menu laporan dan pengaturan, dilengkapi manajemen sesi.
*   **Modul 2 - Kelola Menu:** Fitur CRUD (Create, Read, Update, Delete) untuk daftar makanan/minuman, penyesuaian harga, serta toggle instan untuk menandai stok bahan yang sedang habis.
*   **Modul 3 - Kasir HP:** Antarmuka utama mobile-first dengan navigasi cepat, pencarian menu instan, dan sistem keranjang (cart) untuk memproses pesanan meja secara efisien.
*   **Modul 4 - Pembayaran:** Sistem kalkulator otomatis untuk menjumlahkan total pesanan, pilihan metode pembayaran (Tunai/QRIS), dan input nominal uang pelanggan untuk memunculkan otomatis nilai kembalian.
*   **Modul 5 - Cetak Struk:** Generator data pesanan yang siap didistribusikan ke printer thermal (Bluetooth/USB) dengan format layout struk standar.
*   **Modul 6 - Kelola Pengeluaran:** Formulir pencatatan arus kas keluar harian (contoh: belanja bahan baku harian ke pasar) untuk melacak biaya operasional.
*   **Modul 7 - Laporan:** Dasbor analitik yang menampilkan rekapitulasi penjualan harian/bulanan, rincian pengeluaran, serta kalkulasi laba bersih secara otomatis tanpa hitung manual.
