# PHASE 2: UI-GUIDELINE (USER INTERFACE & EXPERIENCE)
*Sistem Informasi POS Web - Warung Makan Pecel Lele Mawar Bogor*

## 1. Palet Warna (Color System - Tailwind CSS)
*   **Background (Dasar):** `bg-white` (Putih murni untuk area konten) dan `bg-gray-50` (Abu-abu sangat terang untuk latar belakang aplikasi) agar tampilan terasa bersih dan lega.
*   **Primary Accent (Aksen Utama):** `text-green-600` / `bg-green-500`. Warna hijau yang adem digunakan untuk elemen navigasi, ikon kategori, outline input form, dan notifikasi sukses.
*   **Call-to-Action (Tombol Kritis):** `bg-orange-500` (Vibrant Orange). Digunakan khusus untuk tombol eksekusi akhir seperti "Bayar Sekarang", "Simpan Menu", dan "Cetak Struk".
*   **Typography (Teks):** `text-gray-800` untuk teks utama dan `text-gray-500` untuk teks sekunder.

## 2. Tipografi (Typography)
*   **Font Family:** *Inter* atau *Roboto* (Font sans-serif standar modern).
*   **Hirarki Ukuran:** Judul halaman (20px - 24px, Bold), Teks utama (14px - 16px, Regular), Teks label/keterangan (12px, Medium).

## 3. Struktur Tata Letak (Layouting)
*   **Layout Mobile (Modul Kasir HP & Pembayaran):**
    *   *Top Bar:* Sticky, menampilkan bar pencarian cepat dan ikon chip kategori.
    *   *Content Area:* Grid menu yang padat (hemat ruang) dengan tombol "+" yang touch-friendly.
    *   *Bottom Bar (Cart):* Floating bar di bagian bawah layar menampilkan ringkasan harga dan tombol besar "PROSES BAYAR".
*   **Layout Desktop/Tablet (Modul Admin):**
    *   *Sidebar Left:* Menu navigasi vertikal.
    *   *Main Dashboard:* Area luas berbasis Card berwarna putih dengan subtle shadow.

## 4. Interaksi & Status Komponen (Component States)
*   **Active/Focus:** Kolom input yang sedang diisi memiliki garis batas hijau.
*   **Disabled (Stok Habis):** Kartu menu yang stoknya dinonaktifkan berubah warna abu-abu (grayscale) dengan teks "Stok Habis".
*   **Feedback:** Toast notification berwarna hijau untuk status "Berhasil".
