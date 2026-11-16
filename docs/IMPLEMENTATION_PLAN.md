# PHASE 3: IMPLEMENTATION PLAN
*Sistem Informasi POS Web (Metode Prototyping) - Warung Makan Pecel Lele Mawar Bogor*

## 1. Arsitektur & Lingkungan Pengembangan
*   **Front-End:** React.js dengan Vite (HMR cepat, cocok untuk spesifikasi laptop i5 gen 8 / RAM 8GB).
*   **Styling:** Tailwind CSS.
*   **Back-End:** Node.js (Express) & Database PostgreSQL.

## 2. Tahapan Eksekusi (Metode Prototyping)
*   **Langkah 1: Inisialisasi & UI Statis (Fokus Front-End)**
    *   Setup repositori proyek.
    *   Membangun komponen UI statis. Prioritas: Modul Kasir HP (Mobile-first).
*   **Langkah 2: Evaluasi Prototipe Awal (Validasi Pengguna)**
    *   Demo rancangan antarmuka kepada Owner (Ayah) di warung untuk memastikan letak tombol dan ukuran teks nyaman digunakan saat ramai.
*   **Langkah 3: Integrasi Logika & Back-End (Fokus Fungsional)**
    *   Menulis routing API dengan Node.js.
    *   Menghubungkan kalkulasi cart React dengan database.
    *   Membuat otomatisasi Modul Laporan (Laba/Rugi).
*   **Langkah 4: Integrasi Perangkat Keras & Finalisasi**
    *   Menghubungkan fungsi ekspor ke printer thermal Bluetooth/USB.
    *   Testing alur dari login hingga laporan.
