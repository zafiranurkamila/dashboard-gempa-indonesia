# SLIDE PRESENTASI — 8 SLIDE
### Peta Guncangan: Dashboard Gempa Bumi Indonesia 2024–2026
**Kelompok 5 — CAK4XBB3 Visualisasi Data**

Durasi presentasi 10 menit. Alokasi waktu disarankan tertera di tiap slide.
Teks dalam tanda kurung adalah catatan pembicara, jangan ditulis di slide.

---

## SLIDE 1 — Judul  *(30 detik)*

# Peta Guncangan
### Dashboard Visualisasi Data Interaktif Gempa Bumi Indonesia 2024–2026

**Kelompok 5**
Daniandra Prayudisty Ilham — 103012300052
Celsyka Zahra Sabila — 103012300144
Zafira Nur Kamila — 103012330195
Ainun Widyah Astanti — 103012300101
Safira — 103012330038

CAK4XBB3 Visualisasi Data — Fakultas Informatika, Telkom University

🌐 **https://NAMA-PROYEK.vercel.app**

> *(Pembuka: "Selamat pagi, kami Kelompok 5. Dashboard kami sudah online, silakan dibuka sendiri di HP Bapak di alamat ini.")*

---

## SLIDE 2 — Latar Belakang & Pertanyaan  *(1 menit)*

### Indonesia diguncang lebih dari dua kali setiap hari

- Pertemuan **tiga lempeng tektonik** + jalur **Cincin Api Pasifik**
- Katalog USGS mencatat **2.373 gempa M ≥ 4,5** dalam 3 tahun
- Data mentahnya berupa ribuan baris angka — tidak terbaca orang awam

### Empat pertanyaan yang ingin dijawab

1. **Di mana** gempa paling sering terjadi?
2. **Kapan** aktivitas memuncak?
3. **Seberapa dalam** pusatnya?
4. **Apakah gempa lebih dalam = lebih kuat?**

> *(Tekankan: tujuan kami mengubah katalog mentah jadi sesuatu yang bisa dibaca dalam hitungan detik.)*

---

## SLIDE 3 — Dataset  *(1 menit)*

### USGS Earthquake Catalog

| | |
|---|---|
| Sumber | earthquake.usgs.gov/fdsnws/event/1/ |
| Format | GeoJSON, domain publik, tanpa API key |
| Periode | 1 Jan 2024 – 12 Des 2026 |
| Filter | M ≥ 4,5 pada kotak 94,5°–141,5° BT, 11,5° LS – 6,5° LU |

### Pembersihan data

```
3.150 kejadian hasil unduhan
 −777 kejadian luar Indonesia (Filipina 573, Timor Leste 182, PNG 16, Palau 3, Malaysia 3)
─────────
2.373 kejadian dipakai
```

**7 variabel:** magnitudo, kedalaman, lintang, bujur, tanggal, lokasi, wilayah

> *(Poin penting untuk disebut: kotak koordinat berbentuk persegi, jadi ikut menarik negara tetangga. Kami bersihkan manual. Ini bukti data kami nyata dan sudah diverifikasi.)*

---

## SLIDE 4 — Temuan 1 & 2  *(2 menit)*

### Maluku menanggung hampir separuh guncangan

*[Screenshot Gambar 1 — bar chart]*

> **1.035 kejadian = 43,6%** dari seluruh data
> Bandingkan: Jawa 140, Kalimantan hanya 7

### Lonjakan bulanan bukan "musim gempa"

*[Screenshot Gambar 2 — line chart]*

> Agustus 2026: **266 kejadian**, 4× rata-rata bulanan (65,9)
> **215 di antaranya di Bali & Nusa Tenggara** — gempa susulan dari M 7,8 Ende, 14 Agustus 2026

> *(Ini temuan paling menarik. Awalnya kami kira ada periode rawan gempa. Setelah difilter per wilayah, ternyata satu gempa besar + ratusan susulan. Tanpa fitur filter, kesimpulan kami akan salah.)*

---

## SLIDE 5 — Temuan 3 & 4  *(2 menit)*

### Tiga dari empat gempa berpusat dangkal

*[Screenshot Gambar 3 — doughnut chart]*

> Dangkal < 70 km: **76,7%** — median kedalaman hanya **35 km**
> Pada magnitudo sama, gempa dangkal jauh lebih merusak

### Lebih dalam ≠ lebih kuat

*[Screenshot Gambar 4 — scatter plot]*

> Korelasi Pearson magnitudo–kedalaman: **r = −0,04** (praktis nol)
> Rata-rata magnitudo gempa dangkal 4,79 vs gempa dalam 4,83

> *(Jika ditanya soal garis lurus di scatter pada 10 km dan 35 km: itu nilai baku USGS saat kedalaman tidak bisa ditentukan pasti. Keterbatasan katalog, sudah kami catat di laporan.)*

---

## SLIDE 6 — Interaktivitas & Animasi  *(1,5 menit — DEMO LANGSUNG)*

### Interaktif
- **Bola bumi episentrum** — 2.373 titik merah di atas proyeksi ortografis yang digambar sendiri di canvas, bisa diseret dan menyorot wilayah bergantian
- **Tooltip hover** di keempat chart
- **Filter wilayah** — 7 gugus kepulauan
- **Filter tahun** — 2024 / 2025 / 2026
- **Slider magnitudo** — 4,5 sampai 7,0
- **Toggle legenda** pada line chart
- **Narasi otomatis** — kalimat insight ikut berubah mengikuti filter

### Animasi
- **Count-up** angka kunci (`requestAnimationFrame`, ease-out cubic 900 ms)
- **Entrance Chart.js** (`easeOutQuart`, 1.000–1.200 ms)
- **Rotasi bola bumi** lewat `requestAnimationFrame`, perpindahan antarwilayah ease-in-out cubic 1.500 ms
- **CSS fade-in** bertahap, nonaktif otomatis bila `prefers-reduced-motion`

> *(DEMO LANGSUNG di sini, bukan screenshot. Urutan: pilih wilayah Jawa → tunjukkan semua angka berubah, lalu geser slider ke 6,0 → tunjukkan tabel menyisakan gempa besar saja, lalu klik legenda line chart.)*

---

## SLIDE 7 — Teknologi & Deployment  *(1 menit)*

### Dibangun tanpa framework

```
dashboard-gempa/
├── index.html    struktur halaman
├── style.css     tampilan
├── app.js        olah data, chart, interaksi
├── globe.js      bola bumi di canvas
├── data.js       2.373 kejadian gempa
├── land.js       garis pantai Natural Earth 110m
└── README.md
```

- **Chart.js 4.4.1** via CDN jsDelivr
- Bola bumi digambar sendiri dengan **Canvas 2D**, tanpa D3 maupun Three.js
- HTML + CSS + JavaScript murni, **tanpa npm, tanpa build**

### Deployment

GitHub (repo publik) → import ke **Vercel** → Framework Preset: Other → Deploy

**https://NAMA-PROYEK.vercel.app**
Sudah diuji di laptop dan di HP lewat jaringan seluler

> *(Buka URL di HP saat presentasi sebagai bukti benar-benar online.)*

---

## SLIDE 8 — Kesimpulan  *(1 menit)*

### Empat pertanyaan, empat jawaban

| Pertanyaan | Jawaban |
|---|---|
| Di mana? | **Maluku**, 43,6% dari seluruh kejadian |
| Kapan? | **Tidak ada pola musiman** — lonjakan = rentetan gempa susulan |
| Seberapa dalam? | **76,7% dangkal** (< 70 km), median 35 km |
| Lebih dalam = lebih kuat? | **Tidak.** r = −0,04 |

### Kendala
Kotak koordinat lintas negara · 2.373 titik memberatkan scatter · wilayah harus diturunkan dari koordinat · kedalaman baku USGS

### Rencana lanjutan
Peta sebaran Leaflet · tarik data real-time dari API · pembanding data BMKG · animasi lini masa · unduh CSV

# Terima kasih
### Siap menerima pertanyaan

---

## LAMPIRAN — Antisipasi Pertanyaan Dosen

**"Kenapa ambang magnitudonya 4,5, bukan semua gempa?"**
Di bawah 4,5 katalog global USGS tidak lengkap untuk Indonesia karena keterbatasan kerapatan sensor. Kalau dipaksakan, tren bulanan jadi mencerminkan sebaran alat, bukan aktivitas tektonik.

**"Kenapa pakai USGS, bukan BMKG?"**
USGS menyediakan katalog historis tiga tahun sekaligus dalam satu permintaan tanpa registrasi, dengan format GeoJSON yang konsisten. API publik BMKG hanya menyajikan gempa terkini, tidak cukup untuk analisis tren.

**"Datanya real-time atau statis?"**
Saat ini snapshot per 12 Desember 2026 yang disimpan di `data.js`, supaya dashboard tetap jalan meski API USGS sedang bermasalah. Pengembangan berikutnya adalah menarik langsung dari API.

**"Bagaimana cara menentukan wilayahnya?"**
Katalog USGS tidak punya kolom provinsi, jadi kami memetakan koordinat lintang–bujur ke tujuh gugus kepulauan memakai batas koordinat. Kami akui ini kurang presisi untuk kejadian di perairan perbatasan, dan sudah dicatat sebagai keterbatasan.

**"Kenapa ada titik berbaris lurus di scatter plot?"**
Itu kejadian dengan kedalaman tercatat tepat 10 km atau 35 km, yaitu nilai baku yang dipakai USGS ketika kedalaman sebenarnya tidak bisa ditentukan.

**"Bola buminya pakai library apa?"**
Tidak pakai library sama sekali. Proyeksi ortografisnya kami hitung manual dari rumus bola, garis pantainya dari Natural Earth 110m yang kami dekode sendiri dari TopoJSON, lalu digambar di atas elemen canvas. Titik merahnya adalah 2.373 episentrum dari dataset yang sama dengan keempat chart.

**"Apa gunanya dashboard ini?"**
Memberi gambaran cepat wilayah mana yang paling sering terguncang dan seberapa dangkal pusatnya — informasi dasar untuk kesiapsiagaan. Dominasi gempa dangkal di Maluku, misalnya, berarti wilayah itu butuh perhatian lebih pada kesiapan bangunan.
