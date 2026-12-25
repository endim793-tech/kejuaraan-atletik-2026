# Website Kejuaraan Atletik Kepelatihan 2026

## Fitur
- Form pendaftaran: nama, NIM, program studi/departemen, email, jenis kelamin, nomor lomba.
- Biaya pendaftaran Rp100.000 per nomor; total otomatis dihitung sesuai jumlah nomor yang dipilih.
- Pilihan: 100M, 3000M, 4×400M MIX, Lompat Jauh, Lempar Lembing.
- Upload bukti transfer JPG/PNG/PDF maksimal 3 MB.
- NIM unik untuk mencegah pendaftaran ganda.
- Daftar peserta publik tidak menampilkan NIM, email, atau bukti pembayaran.
- Panel panitia di `/admin.html` untuk melihat bukti dan mengubah status.
- Data disimpan di SQLite.

## Menjalankan
1. Instal Node.js LTS.
2. Ekstrak ZIP dan buka terminal di folder proyek.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi SESSION_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD, rekening, nama pemilik rekening, biaya pendaftaran, lokasi, dan WhatsApp panitia (nilai awal sudah diisi sesuai data panitia).
6. Jalankan `npm start`, lalu buka `http://localhost:3000`.
7. Panel panitia: `http://localhost:3000/admin.html`.

## Sebelum online
Gunakan hosting Node.js dengan persistent disk/volume untuk database dan folder uploads. Aktifkan HTTPS, ubah password admin dan SESSION_SECRET, lakukan backup rutin, dan uji seluruh alur sebelum pendaftaran dibuka. Jangan memakai penyimpanan sementara karena data peserta dan bukti transfer bisa hilang saat server restart.

Paket ini adalah kode awal, belum dipublikasikan ke internet. Domain dan hosting harus disiapkan terpisah. Detail rekening dan biaya awal mengikuti data yang diberikan panitia; periksa kembali sebelum website dipublikasikan.
