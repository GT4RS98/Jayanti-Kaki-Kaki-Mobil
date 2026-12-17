# Jayanti Kaki Kaki Mobil — Official Website

Website resmi Jayanti Kaki Kaki Mobil: <https://jayantikakikaki.my.id>.

Dokumen ini menjadi panduan teknis repository. Perubahan website harus mengikuti struktur dan aturan di bawah agar pengembangan berikutnya konsisten.

## Baseline repository

- Branch produksi: `main`.
- Baseline kode saat audit kualitas: `f92f2cafca15de3b85fc1b1f69800e20d6140bba`.
- Jenis aplikasi: website statis.
- Teknologi: HTML, CSS, dan JavaScript vanilla.
- Framework, package manager, dan proses build: tidak digunakan.
- Bahasa halaman: Indonesia (`lang="id"`).
- Font: Montserrat dari Google Fonts, dengan fallback sans-serif.
- Palet utama: hitam `#111111`, kuning emas `#FDC729`, dan putih.

Baseline SHA adalah titik referensi audit, bukan pengganti riwayat Git. Setelah perubahan disetujui dan digabung ke `main`, baseline aktif mengikuti commit terbaru pada `main`.

## Struktur proyek

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml
├── assets/
│   ├── css/
│   │   └── main.css
│   └── js/
│       └── main.js
├── index.html
├── README.md
└── image dan aset visual di root repository
```

## Tanggung jawab file

| File | Fungsi |
| --- | --- |
| `index.html` | Struktur halaman, metadata, konten, tautan cabang, kontak, dan referensi aset. |
| `assets/css/main.css` | Desain visual, komponen, warna, tata letak, dan breakpoint responsif. |
| `assets/js/main.js` | Navigasi seluler, penutupan menu, tahun footer, tombol kembali ke atas, dan scroll reveal. |
| `.github/workflows/deploy.yml` | Menjalankan deployment otomatis ketika ada push ke `main`. |

## Referensi aset gambar saat ini

Aset berikut berada di root repository.

| File | Penggunaan pada halaman saat baseline |
| --- | --- |
| `image black.jpg` | Logo di header dan footer; menggunakan path relatif. |
| `REBORN DAN ZENIX.png` | Ilustrasi utama hero; menggunakan path relatif. |
| `Kaki Kaki.png` | Background kartu layanan Rekondisi Kaki-Kaki; menggunakan GitHub image URL dengan `?raw=true`. |
| `Racksteer.png` | Background kartu layanan Rekondisi Rack Steer; menggunakan GitHub image URL dengan `?raw=true`. |
| `Shock Absorber.png` | Background kartu layanan Shock Absorber; menggunakan GitHub image URL dengan `?raw=true`. |
| `disc brake.png` | Background kartu layanan Komponen Roda & Rem; menggunakan GitHub image URL dengan `?raw=true`. |

Aset root lain yang tersedia tetapi tidak sedang direferensikan oleh halaman pada baseline ini: `Disc Caliper.png`, `HRV.png`, `Lexus Ls250.png`, `Neon Gold Audi A4 on Black.png`, dan `image yellow.jpg`. Jangan menghapus atau mengganti aset tersebut tanpa memastikan tidak ada kebutuhan desain yang masih menggunakannya.

### Aturan penggunaan gambar

- Logo dan gambar hero saat ini memakai path relatif repository.
- Empat background kartu layanan memakai URL GitHub berbentuk `https://github.com/GT4RS98/Jayanti-Kaki-Kaki-Mobil/blob/main/NAMA-FILE?raw=true`. Pertahankan metode ini selama masih menjadi metode yang terbukti tampil pada website.
- Nama file dan kapitalisasi harus sama persis dengan nama aset di repository.
- Jika mengganti gambar kartu, pastikan file tujuan benar-benar tersedia dan URL-nya mengarah ke file yang dimaksud.
- Jangan mengubah URL gambar hanya demi menyeragamkan path tanpa menguji hasil tampil di website.

## Struktur halaman

Urutan bagian utama pada `index.html` saat baseline:

1. Header dan navigasi.
2. Hero.
3. Tentang dan keunggulan.
4. Layanan.
5. Prinsip pemeriksaan dan penanganan.
6. Proses konsultasi dan pemeriksaan.
7. Direktori cabang.
8. Panel kontak.
9. Footer dan tautan media sosial.

Navigasi menggunakan anchor ID pada halaman. Jika menambah, menghapus, atau mengganti ID bagian, perbarui tautan navigasi yang terkait.

## Perilaku JavaScript

`assets/js/main.js` menangani:

- Toggle navigasi pada layar kecil melalui `.menu-toggle` dan `#primary-navigation`.
- Menutup menu setelah tautan navigasi dipilih, tombol Escape ditekan, atau viewport kembali ke desktop.
- Mengisi tahun footer dari waktu browser.
- Menampilkan tombol kembali ke atas setelah halaman digulir.
- Menambahkan scroll reveal berbasis `IntersectionObserver` untuk elemen konten, dengan fallback agar konten tetap terlihat jika fitur tidak tersedia dan dukungan `prefers-reduced-motion`.

Jaga atribut aksesibilitas seperti `aria-expanded`, `aria-controls`, dan label tombol saat mengubah navigasi.

## Desain responsif dan aksesibilitas

Breakpoint utama yang digunakan:

- `1100px`: grid cabang berubah dari empat menjadi dua kolom.
- `980px`: navigasi desktop beralih ke tombol menu; breakpoint JavaScript untuk menutup menu saat kembali ke desktop adalah `981px`.
- `720px`: tata letak utama beralih ke susunan mobile dan tombol mengambang disesuaikan.
- `520px`: grid layanan dan cabang menjadi satu kolom.
- `420px`: tipografi dan beberapa jarak elemen kecil disesuaikan.

CSS juga menyediakan indikator `:focus-visible`, tautan skip-to-content, dan penyesuaian `prefers-reduced-motion`. Pertahankan dukungan keyboard dan reduced motion saat mengembangkan komponen.

## Deployment

Workflow `.github/workflows/deploy.yml` berjalan pada event push ke branch `main` dan menggunakan GitHub Actions runner self-hosted Linux x64.

Langkah deployment menjalankan:

```bash
sudo -n /usr/local/sbin/jayanti-deploy
```

Dengan demikian, perubahan pada branch selain `main` tidak otomatis menjadi rilis produksi. Perubahan baru masuk ke produksi setelah Pull Request disetujui dan digabung ke `main`, lalu workflow deployment berhasil.

## Aturan pengembangan

1. Gunakan Pull Request untuk semua perubahan; jangan mengedit `main` secara langsung.
2. Buat branch terpisah dengan nama yang menjelaskan tujuan perubahan.
3. Batasi satu PR pada satu kelompok perubahan yang saling berkaitan.
4. Jangan mengubah konten alamat, nomor WhatsApp, akun media sosial, atau klaim layanan tanpa dasar yang jelas.
5. Jangan menghapus aset sebelum memeriksa seluruh referensinya.
6. Jangan menambahkan dependency atau framework tanpa kebutuhan dan persetujuan yang jelas.
7. Jangan memasukkan token, password, private key, atau rahasia lain ke repository.
8. Jelaskan file yang berubah, alasan perubahan, dan cara verifikasi di deskripsi PR.
9. Setelah merge, periksa status GitHub Actions dan verifikasi halaman produksi sebelum menyatakan rilis selesai.

## Pemeriksaan sebelum rilis

- [ ] Periksa perubahan HTML, CSS, dan JavaScript.
- [ ] Pastikan semua tautan anchor mengarah ke ID yang tersedia.
- [ ] Pastikan semua aset lokal dan URL gambar dapat dimuat.
- [ ] Uji navigasi keyboard dan menu mobile.
- [ ] Periksa tampilan pada lebar 320px, 375px, 420px, 520px, 720px, 900px, 980px, dan desktop.
- [ ] Periksa tautan WhatsApp, Google Maps, Instagram, dan Facebook.
- [ ] Pastikan tidak ada informasi rahasia di perubahan.
- [ ] Pastikan GitHub Actions deployment berhasil setelah merge.
- [ ] Verifikasi website produksi di <https://jayantikakikaki.my.id>.

## Catatan audit baseline

Dokumentasi ini merekam struktur dan perilaku yang terlihat pada commit baseline di atas. Status workflow terakhir yang diperiksa saat penyusunan baseline adalah berhasil. Pemeriksaan kode melalui repository tidak dengan sendirinya membuktikan seluruh tampilan lintas-browser atau seluruh tautan eksternal sudah diuji secara langsung; lakukan checklist rilis untuk setiap perubahan yang berdampak.
