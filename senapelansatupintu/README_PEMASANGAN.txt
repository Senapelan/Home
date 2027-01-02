PEMBARUAN TEMA GLOBAL — SENAPELAN SATU PINTU

STRUKTUR:
- shared.css dan shared.js tetap berada di root.
- Setiap tema berada di tema/Nama Tema/nama_file.css dan nama_file.js.
- Folder tema mendukung nama dengan spasi, misalnya "Hari Guru".

FITUR:
- Registrasi tema dari Editor (Admin/Super Admin).
- Tema aktif disimpan di SETTINGS: ACTIVE_THEME_ID, ACTIVE_THEME_CSS, ACTIVE_THEME_JS.
- Daftar tema disimpan pada sheet THEMES.
- Semua halaman memuat shared.js; bootstrap cache tema CSS ditambahkan di head.
- Loader memuat CSS lalu JS, dan mempertahankan tema sebelumnya jika salah satu gagal.

LANGKAH:
1. Upload semua file HTML, shared.css, shared.js, Code.gs ke GitHub Pages / Apps Script sesuai lokasi.
2. Upload seluruh folder tema/ beserta isi subfolder.
3. Deploy ulang Apps Script sebagai versi baru.
4. Login sebagai Admin/Super Admin, buka Editor, daftarkan tema:
   Nama tema, folder, file CSS, file JS.
5. Pastikan kedua file sudah ada di GitHub Pages sebelum aktivasi.
6. Pilih tema dan simpan pengaturan untuk mengaktifkan.

CATATAN:
- Tema Halowen disertakan sebagai placeholder CSS; buat desain finalnya sendiri sebelum diaktifkan.
- Untuk mencegah tema lama muncul pada perangkat yang belum pernah menyimpan cache, halaman akan menerapkan tema setelah respons konfigurasi server diterima. Perangkat yang pernah memuat tema akan memakai cache saat awal buka.
- Belum ada akses deployment langsung ke GitHub Pages atau Google Apps Script dari paket ini.
