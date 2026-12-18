-- ============================================================================
-- Source of Truth Database Schema & Seed Data
-- Project: POS Warung Makan Pecel Lele Mawar Bogor
-- Engine : MySQL 8.0+ (InnoDB, utf8mb4_unicode_ci)
-- Notes  : Menggunakan naming bebas SQL reserved keywords & mendukung transaksi ACID
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `pos_pecel_lele_mawar`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `pos_pecel_lele_mawar`;

SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. Tabel Pengguna & Hak Akses (Role-Based Access: Admin & Owner)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_code` VARCHAR(32) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `role_name` ENUM('admin', 'owner') NOT NULL DEFAULT 'admin',
  `pin_hash` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_code` (`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Tabel Master Kategori & Katalog Menu
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `menu_items`;
CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `menu_code` VARCHAR(32) NOT NULL,
  `menu_name` VARCHAR(120) NOT NULL,
  `category_name` ENUM('Makanan', 'Minuman', 'Tambahan') NOT NULL DEFAULT 'Makanan',
  `description_text` VARCHAR(255) NULL,
  `unit_price` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `image_url` VARCHAR(500) NULL,
  `is_favorite` TINYINT(1) NOT NULL DEFAULT 0,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_menu_code` (`menu_code`),
  KEY `idx_menu_category` (`category_name`),
  KEY `idx_menu_available` (`is_available`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Tabel Header Transaksi Penjualan (Kasir)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `transactions`;
CREATE TABLE IF NOT EXISTS `transactions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invoice_number` VARCHAR(40) NOT NULL,
  `cashier_user_id` INT UNSIGNED NOT NULL,
  `customer_label` VARCHAR(100) NOT NULL DEFAULT 'Pelanggan Umum',
  `order_type` ENUM('Dine-In', 'Takeaway') NOT NULL DEFAULT 'Dine-In',
  `payment_method` ENUM('Tunai', 'QRIS') NOT NULL DEFAULT 'Tunai',
  `payment_status` ENUM('PAID', 'CANCELLED') NOT NULL DEFAULT 'PAID',
  `subtotal_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `discount_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `cash_received` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `change_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `notes_text` VARCHAR(255) NULL,
  `transaction_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_invoice_number` (`invoice_number`),
  KEY `idx_trx_date` (`transaction_date`),
  KEY `idx_trx_payment_method` (`payment_method`),
  CONSTRAINT `fk_trx_cashier_user` FOREIGN KEY (`cashier_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Tabel Detail Item Transaksi Penjualan
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `transaction_items`;
CREATE TABLE IF NOT EXISTS `transaction_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `transaction_id` INT UNSIGNED NOT NULL,
  `menu_item_id` INT UNSIGNED NULL,
  `menu_name_snapshot` VARCHAR(120) NOT NULL,
  `unit_price_snapshot` DECIMAL(12, 2) NOT NULL,
  `quantity_value` INT UNSIGNED NOT NULL DEFAULT 1,
  `line_total` DECIMAL(12, 2) NOT NULL,
  `item_note` VARCHAR(150) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_trx_items_trx_id` (`transaction_id`),
  KEY `idx_trx_items_menu_id` (`menu_item_id`),
  CONSTRAINT `fk_trx_items_trx` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_trx_items_menu` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Tabel Operasional Pengeluaran Warung
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `expenses`;
CREATE TABLE IF NOT EXISTS `expenses` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `expense_code` VARCHAR(40) NOT NULL,
  `recorded_by_user_id` INT UNSIGNED NOT NULL,
  `expense_title` VARCHAR(150) NOT NULL,
  `expense_category` ENUM('Bahan Baku', 'Gas & Listrik', 'Kemasan', 'Operasional Lainnya') NOT NULL DEFAULT 'Bahan Baku',
  `expense_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `expense_date` DATE NOT NULL,
  `notes_text` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_expense_code` (`expense_code`),
  KEY `idx_expense_date` (`expense_date`),
  CONSTRAINT `fk_expenses_user` FOREIGN KEY (`recorded_by_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Tabel Konfigurasi Toko & Pembayaran (QRIS / Profil Struk)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `store_settings`;
CREATE TABLE IF NOT EXISTS `store_settings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(64) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `description_text` VARCHAR(255) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_setting_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- SEED DATA DUMMY (Selaras dengan Katalog & Operasional Frontend)
-- ============================================================================

INSERT INTO `users` (`id`, `user_code`, `full_name`, `role_name`, `pin_hash`, `is_active`) VALUES
(1, 'USR-ADM-01', 'Admin Kasir', 'admin', '$2b$10$placeholderHashAdmin123456789012345678901234567890', 1),
(2, 'USR-OWN-01', 'Owner Warung Mawar', 'owner', '$2b$10$placeholderHashOwner123456789012345678901234567890', 1);

INSERT INTO `menu_items` (`id`, `menu_code`, `menu_name`, `category_name`, `description_text`, `unit_price`, `image_url`, `is_favorite`, `is_available`) VALUES
(1, 'MNU-001', 'Pecel Lele', 'Makanan', 'Sambal, lalapan, nasi', 18000.00, '/images/pecel-lele.jpg', 1, 1),
(2, 'MNU-002', 'Pecel Ayam', 'Makanan', 'Sambal, lalapan, nasi', 21000.00, '/images/pecel-ayam.jpg', 1, 1),
(3, 'MNU-003', 'Ayam Goreng', 'Makanan', 'Gurih dan renyah', 16000.00, '/images/ayam-goreng.jpg', 0, 1),
(4, 'MNU-004', 'Lele Goreng', 'Makanan', 'Gurih dan renyah', 13000.00, '/images/lele-goreng.jpg', 0, 1),
(5, 'MNU-005', 'Soto Ayam', 'Makanan', 'Kuah kuning gurih hangat dengan suwiran ayam dan telur', 15000.00, '/images/soto-ayam.jpg', 0, 1),
(6, 'MNU-006', 'Nasi Uduk', 'Tambahan', 'Nasi uduk gurih wangi daun salam dan bawang goreng', 6000.00, '/images/nasi-uduk.jpg', 0, 1),
(7, 'MNU-007', 'Tahu & Tempe Goreng', 'Tambahan', 'Seporsi tahu dan tempe goreng hangat', 5000.00, '/images/tahu-tempe.jpg', 0, 1),
(8, 'MNU-008', 'Es Teh Manis', 'Minuman', 'Teh melati segar dingin manis pas', 5000.00, '/images/es-teh-manis.jpg', 1, 1),
(9, 'MNU-009', 'Es Jeruk Peras', 'Minuman', 'Jeruk peras asli segar dingin', 7000.00, '/images/es-jeruk.jpg', 0, 1);

INSERT INTO `transactions` (`id`, `invoice_number`, `cashier_user_id`, `customer_label`, `order_type`, `payment_method`, `payment_status`, `subtotal_amount`, `discount_amount`, `total_amount`, `cash_received`, `change_amount`, `notes_text`, `transaction_date`) VALUES
(1, 'INV-20261204-001', 1, 'Meja 01', 'Dine-In', 'Tunai', 'PAID', 41000.00, 0.00, 41000.00, 50000.00, 9000.00, 'Sambal dipisah', '2026-12-04 12:15:00'),
(2, 'INV-20261204-002', 1, 'Bungkus - Kak Rina', 'Takeaway', 'QRIS', 'PAID', 47000.00, 0.00, 47000.00, 47000.00, 0.00, 'Lalapan lebih banyak', '2026-12-04 12:40:00'),
(3, 'INV-20261204-003', 2, 'Meja 03', 'Dine-In', 'Tunai', 'PAID', 26000.00, 0.00, 26000.00, 30000.00, 4000.00, NULL, '2026-12-04 13:10:00');

INSERT INTO `transaction_items` (`id`, `transaction_id`, `menu_item_id`, `menu_name_snapshot`, `unit_price_snapshot`, `quantity_value`, `line_total`, `item_note`) VALUES
(1, 1, 1, 'Pecel Lele', 18000.00, 2, 36000.00, 'Sambal pedas'),
(2, 1, 8, 'Es Teh Manis', 5000.00, 1, 5000.00, NULL),
(3, 2, 2, 'Pecel Ayam', 21000.00, 2, 42000.00, 'Paha atas'),
(4, 2, 7, 'Tahu & Tempe Goreng', 5000.00, 1, 5000.00, NULL),
(5, 3, 5, 'Soto Ayam', 15000.00, 1, 15000.00, 'Tanpa seledri'),
(6, 3, 6, 'Nasi Uduk', 6000.00, 1, 6000.00, NULL),
(7, 3, 8, 'Es Teh Manis', 5000.00, 1, 5000.00, NULL);

INSERT INTO `expenses` (`id`, `expense_code`, `recorded_by_user_id`, `expense_title`, `expense_category`, `expense_amount`, `expense_date`, `notes_text`) VALUES
(1, 'EXP-20261204-001', 2, 'Belanja Lele Segar 5 Kg & Ayam Potong', 'Bahan Baku', 185000.00, '2026-12-04', 'Pasar Kebon Kembang Bogor'),
(2, 'EXP-20261204-002', 2, 'Cabai Rawit, Tomat, Timun & Kemangi', 'Bahan Baku', 45000.00, '2026-12-04', 'Stok sambal & lalapan harian'),
(3, 'EXP-20261204-003', 2, 'Isi Ulang Gas LPG 3 Kg', 'Gas & Listrik', 22000.00, '2026-12-04', '1 tabung cadangan'),
(4, 'EXP-20261204-004', 2, 'Kertas Nasi Cokelat & Plastik Kresek', 'Kemasan', 18000.00, '2026-12-04', 'Stok takeaway');

INSERT INTO `store_settings` (`setting_key`, `setting_value`, `description_text`) VALUES
('store_name', 'Warung Makan Pecel Lele Mawar Bogor', 'Nama resmi warung pada header aplikasi dan struk'),
('store_address', 'Jl. Mawar, Bogor Barat, Kota Bogor', 'Alamat usaha yang tampil pada struk pembayaran'),
('qris_image_path', '/uploads/qris.jpeg', 'Path gambar kode QRIS statis milik warung'),
('receipt_footer', 'Terima kasih telah berkunjung ke Pecel Lele Mawar!', 'Catatan kaki pada cetak/tampilan struk');
