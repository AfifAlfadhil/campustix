# PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Nama Produk:** CampusTix

**Tagline:** *One Platform, Keep It Lowkey.*

**Gaya Visual:** Neo-Brutalism

**Pemilik Produk:** PT. CampusTix

**Target Rilis:** Fokus Pasar Kampus & Pelajar Surakarta

---

## 1. Latar Belakang & Tujuan Produk

CampusTix adalah platform manajemen dan distribusi tiket acara berbasis web yang menghubungkan **Penyelenggara Event (B2B)**—seperti BEM, Himpunan, UKM, sekolah, dan EO—dengan **Pencari Event (B2C)** yaitu pelajar, mahasiswa, dan pekerja muda.

**Tujuan UI/UX MVP:**

1. Menghilangkan proses manual panitia (cek bukti transfer satu per satu, kirim tiket manual, dan rekap LPJ yang rumit) menjadi alur otomatisasi terintegrasi.


2. Memberikan pengalaman penemuan acara, pembelian tiket, dan penyimpanan e-tiket QR yang cepat, aman, dan anti-ribet bagi pembeli.


3. Menerjemahkan estetika *Pitch Deck* CampusTix yang berani, jujur, dan berkarakter Gen Z ke dalam antarmuka web yang fungsional.

---

## 2. Design System & Arahan Visual (Neo-Brutalism Style)

Seluruh antarmuka web wajib mengadopsi sistem desain **Neo-Brutalism** yang konsisten dengan *Pitch Deck* CampusTix:

### A. Palet Warna (Color Tokens)

* **Canvas / Background Utama:** `#F8F8F6` (Off-White / Warm Paper) — memberikan kontras tinggi tanpa membuat mata cepat lelah.
* **Primary Brand Color:** `#0044FF` (Electric Cobalt Blue) — digunakan untuk kartu utama, *header* penekanan, dan elemen struktural.
* **Secondary / Accent Action:** `#00E588` (Mint Neon Green) — digunakan untuk tombol CTA utama (*Beli Tiket*, *Buat Event*), *badge* status aktif, dan sorotan metrik.
* **Ink / Border / Shadow:** `#111111` (Pitch Black) — digunakan untuk seluruh garis tepi (*border*), bayangan keras (*hard shadow*), dan teks utama.
* **Surface Card:** `#FFFFFF` (Pure White) — untuk area baca formulir, detail tiket, dan tabel data.

### B. Tipografi

* **Display & Heading:** *Space Grotesk* atau *Plus Jakarta Sans* (Weight: 700–800, *Uppercase* untuk judul bagian/tombol, *tight letter-spacing*).
* **Body & UI Controls:** *Plus Jakarta Sans* atau *Inter* (Weight: 400–600, keterbacaan tinggi untuk formulir dan tabel LPJ).
* **Angka, Harga & Kode Tiket:** *JetBrains Mono* atau *Space Mono* (untuk nomor tiket, harga `Rp`, kuota tersisa, dan *countdown* pembayaran).

### C. Komponen & Aturan Styling

* **Border:** Setiap kartu, tombol, dan *input field* menggunakan `border: 2px solid #111111`.
* **Hard Drop Shadow (Tanpa Blur):** Menggunakan `box-shadow: 4px 4px 0px #111111` untuk kartu dan `3px 3px 0px #111111` untuk tombol.
* **Interaksi (Micro-interactions):** Saat tombol di-*hover* atau diklik, elemen bergeser searah bayangan (`transform: translate(2px, 2px)`) dan bayangan menyusut menjadi `1px 1px 0px #111111` untuk memberi sensasi taktil seperti menekan tombol fisik.
* **Bentuk Geometris:** Sudut kartu menggunakan `border-radius: 8px` hingga `12px` dengan potongan *notch* setengah lingkaran di sisi kiri-kanan pada komponen kartu tiket (meniru bentuk tiket fisik di slide *Pitch Deck*).



---

## 3. Persona Pengguna & Alur Utama (User Journey)

Mengacu pada *Customer Journey* di *Pitch Deck* (`Discover -> Explore -> Register -> Purchase -> Check-in -> Return`), sistem dibagi menjadi 3 tampilan antarmuka utama:

1. **Portal B2C (Pembeli Tiket / Peserta):** Pelajar & mahasiswa (13–35 tahun) yang mencari lomba, tryout, seminar, workshop, atau konser kampus.


2. **Dashboard B2B (Penyelenggara Event / Panitia):** Pengurus BEM/UKM/EO (18–24+ tahun) yang butuh pasang tiket cepat, pantau penjualan *real-time*, dan unduh laporan LPJ.


3. **Scanner App (Web-based QR Check-in):** Panitia divisi registrasi di lokasi acara (*D-Day*) yang memindai tiket peserta lewat browser HP.



---

## 4. Spesifikasi Fitur & Kebutuhan Halaman (UI/UX Scope)

### Modul A: Portal Pembeli (B2C)

| Halaman | Komponen UI & Spesifikasi Fungsional |
| --- | --- |
| **1. Beranda & Katalog Event** | • **Hero Section:** Banner asimetris dengan tombol CTA cepat dan kolom pencarian (*Cari seminar, lomba, konser...*).<br>

<br>• **Slot Featured Event:** Carousel kartu event unggulan berbingkai tebal dengan label `FEATURED` berwarna Mint Green (`#00E588`) (mendukung monetisasi *Featured Event*).

<br>

<br>• **Filter Kategori:** Pill-button dengan *hard shadow* (`Semua`, `Seminar & Workshop`, `Lomba`, `Tryout`, `Konser & Festival`, `Fun Run`).

<br>

<br>• **Event Card:** Poster rasio 4:5 atau 16:9, judul event, nama penyelenggara (dengan *badge* verifikasi kampus), tanggal, lokasi, dan harga mulai dari (`Rp...`). |
| **2. Detail Event** | • **Layout 2 Kolom (Desktop) / Sticky Bottom Bar (Mobile):** Kolom kiri berisi poster, deskripsi acara, syarat & ketentuan, dan profil penyelenggara. Kolom kanan berupa kotak pemilihan kategori tiket (*Presale 1*, *VIP*, *Gratis*) dengan indikator sisa kuota.<br>

<br>• **SEO-Ready Structure:** Struktur heading H1/H2 jelas dan URL ramah mesin pencari.

 |
| **3. Checkout & Pembayaran** | • **Ringkasan Pesanan:** Menampilkan harga tiket + rincian biaya layanan transaksi (*pass-through fee* payment gateway) secara transparan.

<br>

<br>• **Form Data Peserta:** Input Nama, Email, No. WhatsApp (untuk pengiriman e-tiket otomatis), dan Instansi/NIM (opsional sesuai kebutuhan panitia).<br>

<br>• **Tukar Poin & Voucher:** Input kode promo dan *toggle* gunakan Poin Loyalitas CampusTix untuk diskon tiket.

<br>

<br>• **Modal Pembayaran:** Integrasi QRIS (tampil langsung QR besar yang mudah di-screenshot), Virtual Account, dan E-Wallet dengan *timer* hitung mundur 10 menit.

 |
| **4. Akun & Dompet E-Tiket** | • **Tab "Tiket Saya":** Daftar tiket aktif dalam bentuk kartu berlekuk (*ticket-notch card*) berisi **QR Code unik**, kode booking, tombol *Download E-Ticket (PNG/PDF)*, dan tombol *Simpan ke Kalender*.

<br>

<br>• **Tab "Sertifikat":** Tombol unduh e-sertifikat otomatis setelah panitia menandai acara selesai / peserta *check-in*.

<br>

<br>• **Tab "Poin & Evaluasi":** Riwayat poin loyalitas dan form ulasan singkat untuk penyelenggara pasca-acara.

 |

---

### Modul B: Dashboard Penyelenggara (B2B)

| Halaman | Komponen UI & Spesifikasi Fungsional |
| --- | --- |
| **1. Overview & Analitik Real-time** | • **KPI Cards (Gaya Blok Brutalism):** 4 kartu metrik utama: *Total Tiket Terjual*, *Total Pendapatan Bersih*, *Peserta Sudah Check-in*, dan *Sisa Kuota*.<br>

<br>• **Grafik Penjualan Harian:** Bar chart bergaya tegas (mirip grafik proyeksi di *Pitch Deck*) untuk melihat lonjakan pembelian.

<br>

<br>• **Banner Upgrade Paket:** Ajakan *upsell* ke **Paket Premium** (buka fitur analitik demografi, custom form, multi-admin, dan bundling media partner).

 |
| **2. Wizard Pembuatan Event** | • **Step 1 (Info Dasar):** Nama event, kategori, poster, deskripsi, tanggal & lokasi.<br>

<br>• **Step 2 (Pengaturan Tiket & Biaya):** Buat variasi tiket (Gratis/Berbayar), kuota, dan jadwal buka-tutup. Menampilkan simulasi potongan platform fee (`Rp2.000/tiket`) dan status *Listing Fee* (Gratis untuk event kampus terverifikasi / `Rp150.000` untuk umum).

<br>

<br>• **Step 3 (Custom Form & Add-on):** Tambah pertanyaan khusus (misal: ukuran kaos, link pengumpulan karya lomba) serta opsi centang paket *Promosi Medsos & Media Partner*.

 |
| **3. Manajemen Peserta & Laporan LPJ** | • **Tabel Data Peserta:** Pencarian cepat berdasarkan nama/email, filter status (*Lunas*, *Pending*, *Sudah Check-in*).<br>

<br>• **Tombol "Export Laporan LPJ":** Sekali klik untuk mengunduh rekapitulasi keuangan dan daftar hadir dalam format `.xlsx` dan `.pdf` yang sudah rapi untuk kebutuhan LPJ kampus.

 |
| **4. Pencairan Dana (Settlement)** | • **Dompet Penyelenggara:** Menampilkan saldo yang dapat ditarik (setelah dikurangi platform fee), status verifikasi rekonsiliasi mingguan, dan form pengajuan pencairan ke rekening resmi panitia/organisasi.

 |

---

### Modul C: Web QR Scanner (Hari-H Acara)

* **Antarmuka Minimalis Mobile-First:** Menggunakan kamera browser tanpa perlu instalasi aplikasi tambahan.


* **Feedback Visual Instan (Full-Screen Flash):**
* **Hijau Neon (`#00E588`) + Suara *Beep*:** Tiket Valid (menampilkan Nama Peserta & Kategori Tiket).
* **Merah / Kuning Terang:** Tiket Sudah Pernah Dipakai (*Duplicate Scan*) atau Tidak Ditemukan (mencegah pemalsuan/calo tiket).




* **Mode Pencarian Manual:** Input nama/kode tiket jika kamera HP panitia terkendala cahaya.

---

## 5. Kriteria Keberhasilan UI/UX (Acceptance Criteria)

1. **Kecepatan Transaksi (Time-to-Checkout):** Pengguna baru dapat menyelesaikan pembelian tiket dari halaman event hingga QRIS muncul dalam waktu **< 90 detik**.
2. **Responsivitas Mobile:** Minimal **80% trafik Gen Z** berasal dari TikTok dan Instagram di perangkat *smartphone*, sehingga seluruh tombol, kartu tiket, dan modal pembayaran wajib nyaman dioperasikan dengan satu tangan (*thumb-friendly*).


3. **Kesiapan LPJ Panitia:** Format ekspor laporan dari dashboard dapat langsung dilampirkan ke dokumen LPJ organisasi mahasiswa tanpa perlu olah rumus ulang di Excel.



---

## 6. Rekomendasi Tahapan Desain (Untuk Tim UI/UX)

Agar selaras dengan pembagian peran tim di *Pitch Deck* (Brand & Graphic Design serta UI/UX & Frontend Dev), pengerjaan desain di Figma disarankan berurutan sebagai berikut:

1. **Fase 1:** Finalisasi *Design Tokens* (Warna, Tipografi, Komponen Kartu Tiket, Tombol Brutalism) + *Wireframe* alur beli tiket & buat event.
2. **Fase 2:** High-Fidelity UI untuk **Portal Pembeli (Mobile & Desktop)** — prioritas utama karena menjadi wajah promosi ke kampus.
3. **Fase 3:** High-Fidelity UI untuk **Dashboard Penyelenggara & Laporan LPJ** serta layar **QR Check-in Scanner**.
