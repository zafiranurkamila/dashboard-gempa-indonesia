# Peta Guncangan — Dashboard Gempa Bumi Indonesia 2024–2026

> Laporan visual interaktif atas 2.373 kejadian gempa bumi bermagnitudo 4,5 ke atas di wilayah Indonesia sepanjang 1 Januari 2024 – 12 Desember 2026, berdasarkan katalog resmi USGS Earthquake Catalog.

🌐 **Demo:** https://NAMA-PROYEK.vercel.app  <!-- ganti setelah deploy -->
📁 **Repository:** https://github.com/USERNAME/NAMA-REPO  <!-- ganti setelah repo dibuat -->

---

## Isi Dashboard

| | Visualisasi | Data yang ditampilkan |
|---|---|---|
| Hero | **Bola bumi interaktif** (canvas, tanpa pustaka) | Proyeksi ortografis berpusat di Nusantara. Seluruh 2.373 episentrum digambar sebagai titik merah, ukurannya mengikuti magnitudo. Bola berpindah otomatis dari satu gugus kepulauan ke gugus berikutnya, wilayah yang sedang disorot ditonjolkan dan ditunjuk garis ke keterangannya. Dapat diseret untuk diputar sendiri. |
| Gambar 1 | **Bar chart** | Jumlah kejadian gempa per gugus kepulauan (Maluku, Bali & Nusa Tenggara, Sumatera, Sulawesi, Papua, Jawa, Kalimantan). Batang tertinggi diberi aksen merah. |
| Gambar 2 | **Line chart** | Tren jumlah kejadian per bulan pada tiga ambang kekuatan: M ≥ 4,5; M ≥ 5,0; dan M ≥ 6,0. |
| Gambar 3 | **Doughnut chart** | Proporsi gempa menurut kedalaman hiposentrum: dangkal (< 70 km), menengah (70–300 km), dalam (> 300 km). |
| Gambar 4 | **Scatter plot** | Hubungan antara magnitudo dan kedalaman; satu titik mewakili satu kejadian. |
| Tabel 1 | **Tabel dinamis** | Sepuluh gempa terkuat sesuai penyaring yang sedang aktif. |

**Fitur interaktif**

- **Tooltip saat hover/ketuk** — nilai magnitudo, kedalaman, tanggal, dan lokasi muncul di setiap chart (Chart.js).
- **Filter dropdown wilayah** — memilih satu gugus kepulauan, seluruh grafik dan angka kunci ikut berubah.
- **Filter dropdown tahun** — 2024, 2025, atau 2026.
- **Slider magnitudo minimum** — rentang 4,5 sampai 7,0 dengan langkah 0,1.
- **Toggle dataset** — klik nama seri pada legenda Gambar 2 untuk menyembunyikan/menampilkan garis.
- **Bola bumi dapat diseret** — pengguna memutar sendiri bola bumi pada hero, siklus otomatis berhenti sementara.
- **Narasi otomatis** — kalimat insight di bawah setiap chart dihitung ulang mengikuti penyaring aktif.

**Animasi**

- **Count-up number** — kelima angka kunci menghitung naik dari nilai lama ke nilai baru (easing *ease-out cubic*, 900 ms) setiap kali penyaring diubah.
- **Animasi entrance Chart.js** — keempat chart tumbuh saat halaman dimuat (`easeOutQuart`, 1.000–1.200 ms).
- **Rotasi bola bumi** — digambar ulang 60 kali per detik melalui `requestAnimationFrame`, dengan perpindahan antarwilayah memakai easing *ease-in-out cubic* selama 1.500 ms.
- **CSS fade-in bertahap** — setiap blok halaman muncul naik perlahan dengan `@keyframes rise`, dinonaktifkan otomatis bila pengguna mengaktifkan *prefers-reduced-motion*.

---

## Sumber Data

- **Nama dataset:** USGS Earthquake Catalog (FDSN Event Web Service)
- **URL sumber:** https://earthquake.usgs.gov/fdsnws/event/1/
- **Parameter unduhan:** `minmagnitude=4.5`, `minlatitude=-11.5`, `maxlatitude=6.5`, `minlongitude=94.5`, `maxlongitude=141.5`, `starttime=2024-01-01`, `endtime=2026-12-13`, `format=geojson`
- **Jumlah baris:** 2.373 kejadian (dari 3.150 hasil unduhan, setelah 777 kejadian di luar wilayah Indonesia dikeluarkan)
- **Variabel:** magnitudo, kedalaman hiposentrum (km), lintang, bujur, tanggal kejadian (UTC), nama lokasi, gugus kepulauan

Data disimpan apa adanya di `data.js` sebagai array JavaScript, sehingga dashboard tetap berjalan tanpa server dan tanpa API key.

---

## Cara Menjalankan di Lokal

Proyek ini murni statis — tidak ada proses build dan tidak ada dependensi npm.

```
# Cara 1: buka langsung
Klik dua kali index.html

# Cara 2: lewat Live Server (VS Code)
Klik kanan index.html → Open with Live Server

# Cara 3: lewat server bawaan Python
python -m http.server 5173
# lalu buka http://localhost:5173
```

---

## Struktur Folder

```
dashboard-gempa/
├── index.html   ← struktur halaman
├── style.css    ← tampilan (tema gelap)
├── app.js       ← pengolahan data, chart, dropdown, dan interaksi
├── globe.js     ← bola bumi pada hero (canvas 2D, proyeksi ortografis)
├── data.js      ← dataset 2.373 kejadian gempa
├── land.js      ← garis pantai dunia (Natural Earth 110m)
├── README.md
└── dokumen/     ← draft laporan dan slide presentasi
```

---

## Teknologi

- **Chart.js 4.4.1** (via CDN jsDelivr) — visualisasi
- **HTML + CSS + JavaScript** murni, tanpa framework
- **Canvas 2D API** — bola bumi digambar sendiri, tanpa D3 maupun Three.js
- **Natural Earth 110m** (domain publik) — garis pantai pada bola bumi
- **Google Fonts** — Instrument Serif, IBM Plex Sans, IBM Plex Mono
- **Vercel** — deployment

---

## Anggota Kelompok 5

| No | Nama | NIM |
|---|---|---|
| 1 | Daniandra Prayudisty Ilham | 103012300052 |
| 2 | Celsyka Zahra Sabila | 103012300144 |
| 3 | Zafira Nur Kamila | 103012330195 |
| 4 | Ainun Widyah Astanti | 103012300101 |
| 5 | Safira | 103012330038 |

Mata kuliah **CAK4XBB3 Visualisasi Data** — Fakultas Informatika, Telkom University.
