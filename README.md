# Jayanti Kaki Kaki Mobil — Official Website

Website resmi Jayanti Kaki Kaki Mobil. Dibuat menggunakan HTML, CSS, dan JavaScript tanpa framework atau proses build.

## Identitas visual

- Warna utama: kuning emas `#FDC729` dan hitam `#111111`.
- Tipografi: Montserrat, dengan fallback sans-serif.
- Tata letak responsif untuk desktop, tablet, dan ponsel.

## Konten

Situs memperkenalkan layanan pemeriksaan dan rekondisi kaki-kaki mobil, suspensi, shockbreaker, serta sistem kemudi. Ketersediaan layanan dan komponen dapat berbeda menurut kendaraan dan cabang; pelanggan sebaiknya mengonfirmasi sebelum datang.

Halaman mencantumkan empat lokasi:
- Antasari, Jakarta Selatan
- Jati Padang, Jakarta Selatan
- Kalimalang, Jakarta Timur
- Cilenggang, Tangerang Selatan

Kontak pusat yang ditampilkan: **+62 819-0833-5809**. Nomor WhatsApp cabang ditampilkan pada bagian masing-masing lokasi.

Alamat, kontak cabang, dan status operasional perlu dikonfirmasi secara berkala sebelum publikasi. Jam layanan yang ditampilkan: Sabtu–Kamis, pukul 08.00–17.00 WIB; Jumat libur.

## Struktur proyek

- `index.html` — struktur halaman dan konten.
- `assets/css/main.css` — gaya visual dan aturan responsif.
- `assets/js/main.js` — navigasi seluler, tahun footer, carousel promo, dan notifikasi promo.
- `assets/data/promotions.json` — daftar promo yang dapat diperbarui tanpa mengubah layout; hanya promo berstatus `active` dengan tanggal berlaku yang valid ditampilkan.
- `Kaki Kaki.png`, `Racksteer.png`, `Shock Absorber.png`, dan `disc brake.png` — gambar latar kartu layanan.
- Foto cabang dapat disimpan di `assets/images/branches/` setelah foto final tersedia.
- Background contact panel sengaja memakai gradient bawaan; URL gambar belum ditentukan.

## Mengelola promo\n\nEdit `assets/data/promotions.json` untuk menambah atau memperbarui poster. Gunakan status `draft` saat materi belum siap. Promo hanya tampil jika status `active`, tanggal mulai dan akhir valid, serta hari ini berada dalam periode tersebut. Isi judul, deskripsi, URL poster, cabang yang berlaku, dan syarat & ketentuan sebelum mengaktifkan promo. Notifikasi kecil akan muncul otomatis saat setidaknya satu promo aktif; pengunjung dapat menutupnya hingga sesi browser berakhir.\n\n## Menjalankan secara lokal

Buka `index.html` langsung di browser, atau jalankan server statis dari direktori proyek. Tidak diperlukan instalasi dependency.

## Pemeriksaan otomatis dan sebelum rilis

GitHub Actions menjalankan pemeriksaan sumber saat pull request dan sebelum deployment ke server. Pemeriksaan mencakup referensi aset lokal, ID dan tautan bagian halaman, atribut alt gambar, tautan eksternal, JSON-LD, keseimbangan blok CSS, serta sintaks JavaScript. Peringatan ukuran gambar ditampilkan agar aset besar dapat diprioritaskan untuk optimasi.


- Pastikan alamat, nomor kontak, dan status setiap cabang masih benar.
- Konfirmasi layanan yang tersedia di masing-masing cabang.
- Periksa tampilan pada lebar layar ponsel, tablet, dan desktop.
- Pastikan gambar hero dan seluruh gambar layanan dapat dimuat dari jalur relatif repository.
- Uji navigasi pada lebar 320px, 375px, 720px, 768px, 900px, 980px, dan desktop.
