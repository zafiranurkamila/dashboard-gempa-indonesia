# LAPORAN PROYEK AKHIR
## Peta Guncangan — Dashboard Visualisasi Data Interaktif Gempa Bumi Indonesia 2024–2026

**Mata Kuliah:** CAK4XBB3 Visualisasi Data
**Program Studi:** S1 Informatika, Fakultas Informatika, Telkom University
**Kelompok:** 5

| No | Nama | NIM |
|---|---|---|
| 1 | Daniandra Prayudisty Ilham | 103012300052 |
| 2 | Celsyka Zahra Sabila | 103012300144 |
| 3 | Zafira Nur Kamila | 103012330195 |
| 4 | Ainun Widyah Astanti | 103012300101 |
| 5 | Safira | 103012330038 |

**URL Dashboard:** https://NAMA-PROYEK.vercel.app
**Repository GitHub:** https://github.com/USERNAME/NAMA-REPO

---

## 1. Pendahuluan

### 1.1 Topik yang Dipilih

Kelompok kami memilih topik **kegempaan di wilayah Indonesia** dan membangun sebuah dashboard visualisasi data interaktif berjudul *Peta Guncangan*. Dashboard ini menyajikan 2.373 kejadian gempa bumi bermagnitudo 4,5 ke atas yang tercatat di wilayah Indonesia sepanjang 1 Januari 2024 hingga 12 Desember 2026.

### 1.2 Mengapa Topik Ini Menarik

Indonesia berada di pertemuan tiga lempeng tektonik besar (Indo-Australia, Eurasia, dan Pasifik) sekaligus berada di jalur Cincin Api Pasifik. Konsekuensinya, gempa bumi bukan peristiwa langka melainkan kejadian harian. Angka 2.373 kejadian dalam kurun tiga tahun berarti **rata-rata lebih dari dua gempa bermagnitudo 4,5 ke atas setiap harinya**.

Persoalannya, data kegempaan umumnya tersedia dalam bentuk katalog mentah berisi ribuan baris koordinat dan angka. Bentuk seperti ini sulit dibaca oleh orang awam. Dengan memvisualisasikannya, pola yang semula tersembunyi di balik ribuan baris data dapat terlihat hanya dalam beberapa detik. Topik ini juga memiliki nilai kebencanaan yang nyata: mengetahui wilayah mana yang paling sering terguncang dan seberapa dangkal pusat gempanya merupakan informasi dasar bagi kesiapsiagaan.

### 1.3 Pertanyaan yang Ingin Dijawab

Dashboard ini dirancang untuk menjawab empat pertanyaan:

1. **Di mana** gempa paling sering terjadi di Indonesia?
2. **Kapan** aktivitas kegempaan memuncak, dan apakah ada pola musiman?
3. **Seberapa dalam** pusat gempa pada umumnya?
4. **Apakah gempa yang lebih dalam cenderung lebih kuat?**

---

## 2. Dataset

### 2.1 Identitas Dataset

| Aspek | Keterangan |
|---|---|
| Nama dataset | USGS Earthquake Catalog (FDSN Event Web Service) |
| Penyedia | United States Geological Survey (USGS) |
| URL sumber | https://earthquake.usgs.gov/fdsnws/event/1/ |
| Format asli | GeoJSON |
| Lisensi | Domain publik, bebas digunakan tanpa registrasi maupun API key |
| Tanggal pengambilan | 12 Desember 2026 |

### 2.2 Parameter Pengambilan Data

Data diambil melalui satu permintaan HTTP ke endpoint USGS dengan parameter berikut:

```
https://earthquake.usgs.gov/fdsnws/event/1/query
  ?format=geojson
  &starttime=2024-01-01
  &endtime=2026-12-13
  &minmagnitude=4.5
  &minlatitude=-11.5   &maxlatitude=6.5
  &minlongitude=94.5   &maxlongitude=141.5
  &orderby=time
```

Ambang magnitudo 4,5 dipilih karena di bawah nilai tersebut katalog global USGS tidak lengkap untuk wilayah Indonesia, sehingga tren bulanan akan bias oleh perbedaan kerapatan sensor, bukan oleh aktivitas tektonik yang sesungguhnya.

### 2.3 Pembersihan Data

Permintaan di atas mengembalikan **3.150 kejadian**. Karena kotak koordinat berbentuk persegi, hasilnya ikut menjaring kejadian di negara tetangga. Kejadian tersebut kami keluarkan secara manual berdasarkan nama negara pada atribut `place`:

| Dikeluarkan | Jumlah |
|---|---|
| Filipina | 573 |
| Timor Leste | 182 |
| Papua Nugini | 16 |
| Palau | 3 |
| Malaysia | 3 |
| **Total dibuang** | **777** |

Kejadian di perairan Indonesia yang tidak menyebut nama negara (Laut Banda, Laut Arafura, Laut Sulawesi) tetap dipertahankan. **Dataset akhir berisi 2.373 baris.**

### 2.4 Variabel yang Dipakai

| Variabel | Tipe | Keterangan |
|---|---|---|
| `mag` | Numerik | Magnitudo gempa (4,5 – 7,8) |
| `depth` | Numerik | Kedalaman hiposentrum dalam kilometer (1,0 – 609,2) |
| `lat`, `lon` | Numerik | Koordinat episentrum |
| `tanggal` | Tanggal | Waktu kejadian (UTC) |
| `lokasi` | Teks | Nama lokasi relatif terhadap kota terdekat |
| `wilayah` | Kategorik | Gugus kepulauan, diturunkan dari koordinat |
| `tsunami` | Biner | Penanda peringatan tsunami USGS |

Pengelompokan `wilayah` dilakukan dengan memetakan setiap pasangan lintang–bujur ke tujuh gugus kepulauan menggunakan batas koordinat sederhana. Data hasil olahan disimpan sebagai array JavaScript pada berkas `data.js` agar dashboard dapat berjalan sepenuhnya statis.

---

## 3. Visualisasi

Dashboard memuat satu bola bumi interaktif pada bagian pembuka, empat chart, dan satu tabel dinamis. Keempat chart dibangun dengan Chart.js versi 4.4.1, sedangkan bola bumi digambar sendiri di atas elemen `<canvas>`.

### 3.0 Pembuka — Bola Bumi Episentrum

*[Sisipkan screenshot bagian pembuka]*

**Yang ditampilkan:** seluruh 2.373 episentrum digambar sebagai titik merah di atas bola bumi, dengan ukuran titik mengikuti magnitudo. Bola bumi memakai **proyeksi ortografis** yang dihitung manual, bukan memakai pustaka pemetaan. Garis pantai diambil dari Natural Earth 110m, didekode sendiri dari format TopoJSON menjadi koordinat lintang–bujur.

Bola berpindah otomatis dari satu gugus kepulauan ke gugus berikutnya setiap beberapa detik. Gugus yang sedang disorot ditonjolkan dengan titik yang lebih terang, sementara gugus lain diredupkan, lalu dihubungkan garis penunjuk ke keterangan jumlah kejadian, porsi nasional, dan magnitudo terbesarnya. Pengguna juga dapat menyeret bola untuk memutarnya sendiri.

**Insight:** bagian ini memperlihatkan sesuatu yang tidak tertangkap oleh keempat chart, yaitu **bentuk geografis sebaran gempa**. Titik-titik merah tidak tersebar acak, melainkan membentuk busur memanjang yang mengikuti garis palung dan batas lempeng, dari barat Sumatera, menyusuri selatan Jawa dan Nusa Tenggara, lalu membelok ke utara di Maluku. Pola busur inilah penjelasan visual mengapa Maluku mendominasi pada Gambar 1.

### 3.1 Gambar 1 — Bar Chart: Jumlah Gempa per Wilayah

*[Sisipkan screenshot Gambar 1]*

**Yang ditampilkan:** jumlah kejadian gempa pada tujuh gugus kepulauan, diurutkan dari yang terbanyak. Batang tertinggi diberi warna merah agar fokus pembaca langsung tertuju ke sana.

**Insight:** **Maluku mencatat 1.035 kejadian, atau 43,6% dari seluruh data** — hampir separuh gempa Indonesia terjadi di satu gugus kepulauan saja. Angka ini sejalan dengan posisi Maluku di titik pertemuan Lempeng Eurasia, Pasifik, dan Laut Filipina. Sebagai pembanding, Jawa hanya mencatat 140 kejadian dan Kalimantan 7 kejadian. Kalimantan yang berada jauh dari batas lempeng aktif praktis bebas dari gempa besar.

| Wilayah | Jumlah | Persentase |
|---|---:|---:|
| Maluku | 1.035 | 43,6% |
| Bali & Nusa Tenggara | 421 | 17,7% |
| Sumatera | 369 | 15,6% |
| Sulawesi | 235 | 9,9% |
| Papua | 166 | 7,0% |
| Jawa | 140 | 5,9% |
| Kalimantan | 7 | 0,3% |

### 3.2 Gambar 2 — Line Chart: Tren Jumlah Gempa per Bulan

*[Sisipkan screenshot Gambar 2]*

**Yang ditampilkan:** jumlah kejadian per bulan selama 36 bulan, dipecah menjadi tiga seri menurut ambang kekuatan (M ≥ 4,5; M ≥ 5,0; M ≥ 6,0).

**Insight:** rata-rata bulanan berada di angka 65,9 kejadian, namun distribusinya sangat tidak merata. **Puncak tertinggi terjadi pada Agustus 2026 dengan 266 kejadian, empat kali lipat rata-rata.** Setelah ditelusuri, 215 dari 266 kejadian tersebut berada di Bali & Nusa Tenggara — yaitu rentetan gempa susulan dari gempa utama **M 7,8 pada 14 Agustus 2026 di 66 km barat laut Ende**. Lonjakan kedua pada April 2026 (180 kejadian) juga merupakan rangkaian susulan dari gempa M 7,4 di timur Bitung.

Temuan ini penting: lonjakan pada grafik bulanan **bukan menunjukkan musim gempa**, melainkan menunjukkan terjadinya satu gempa besar yang diikuti ratusan gempa susulan. Jumlah kejadian per tahun juga meningkat (623 pada 2024; 708 pada 2025; 1.042 pada 2026), dan kenaikan 2026 sebagian besar disumbang oleh dua rentetan susulan tersebut.

### 3.3 Gambar 3 — Doughnut Chart: Distribusi Kedalaman

*[Sisipkan screenshot Gambar 3]*

**Yang ditampilkan:** proporsi gempa menurut klasifikasi kedalaman hiposentrum yang lazim dipakai dalam seismologi.

**Insight:** **76,7% gempa tergolong dangkal (kurang dari 70 km)**, 21,7% menengah, dan hanya 1,7% tergolong dalam. Kedalaman median hanya 35 km. Komposisi ini perlu diwaspadai karena pada magnitudo yang sama, gempa dangkal menghasilkan guncangan permukaan yang jauh lebih kuat dan merusak dibanding gempa dalam. Dominasi gempa dangkal mencerminkan karakter gempa Indonesia yang sebagian besar berasal dari zona subduksi dangkal dan sesar aktif di dekat permukaan.

### 3.4 Gambar 4 — Scatter Plot: Magnitudo terhadap Kedalaman

*[Sisipkan screenshot Gambar 4]*

**Yang ditampilkan:** sebaran 2.373 kejadian pada sumbu magnitudo (X) dan kedalaman (Y, dibalik sehingga permukaan berada di atas), diwarnai menurut kelas kedalaman.

**Insight:** titik-titik menyebar hampir merata pada seluruh rentang kedalaman tanpa membentuk pola naik atau turun. **Koefisien korelasi Pearson antara magnitudo dan kedalaman hanya −0,04**, yang berarti praktis tidak ada hubungan linear di antara keduanya. Rata-rata magnitudo gempa dangkal 4,79 dan gempa dalam 4,83 — selisihnya tidak berarti. Dengan kata lain, **anggapan bahwa gempa yang lebih dalam pasti lebih kuat tidak terbukti pada data ini.** Yang menentukan dampak di permukaan justru kombinasi magnitudo dan kedalaman, bukan kedalaman semata.

Terlihat pula pengelompokan titik pada kedalaman 10 km dan 35 km. Ini adalah nilai baku yang dipakai USGS ketika kedalaman sebenarnya tidak dapat ditentukan dengan pasti, dan merupakan keterbatasan katalog yang perlu disebutkan.

### 3.5 Tabel 1 — Sepuluh Guncangan Terkuat

*[Sisipkan screenshot Tabel 1]*

Tabel ini mengikuti penyaring yang sedang aktif. Pada kondisi tanpa penyaring, gempa terkuat adalah **M 7,8 di 66 km barat laut Ende, Bali & Nusa Tenggara, pada 14 Agustus 2026** dengan kedalaman hanya 10 km — kombinasi magnitudo besar dan pusat dangkal yang paling berbahaya. Sepanjang periode pengamatan tercatat 26 gempa bermagnitudo 6 ke atas dan 2 gempa bermagnitudo 7 ke atas.

---

## 4. Interaktivitas & Animasi

### 4.1 Fitur Interaktif

*[Sisipkan screenshot saat tooltip muncul dan saat filter aktif]*

| Fitur | Penerapan |
|---|---|
| **Tooltip saat hover** | Aktif di keempat chart. Tooltip bar menampilkan jumlah kejadian beserta persentasenya; tooltip scatter menampilkan nama lokasi, magnitudo, kedalaman, dan tanggal kejadian. Tooltip dikustomisasi melalui `Chart.defaults.plugins.tooltip` dan fungsi `callbacks`. |
| **Filter dropdown wilayah** | Memilih satu gugus kepulauan. Seluruh chart, kelima angka kunci, tabel, dan kalimat insight dihitung ulang. |
| **Filter dropdown tahun** | Membatasi data ke 2024, 2025, atau 2026. |
| **Slider magnitudo minimum** | Rentang 4,5–7,0 dengan langkah 0,1, menyaring data secara langsung. |
| **Bola bumi dapat diputar** | Bola bumi pada bagian pembuka dapat diseret dengan tetikus maupun sentuhan. Siklus penyorotan otomatis berhenti sementara selama lima detik setelah pengguna melepas seretan. |
| **Dropdown buatan sendiri** | Dropdown wilayah dan tahun dibuat ulang sebagai komponen tersendiri agar panel pilihannya ikut bertema gelap, lengkap dengan navigasi papan ketik (panah atas/bawah, Enter, Escape). Elemen `<select>` asli tetap dipertahankan sebagai sumber nilai demi aksesibilitas. |
| **Toggle dataset** | Legenda Gambar 2 dapat diklik untuk menyembunyikan atau memunculkan kembali salah satu dari tiga garis. Memakai perilaku bawaan legenda Chart.js. |
| **Tombol atur ulang** | Mengembalikan ketiga penyaring ke kondisi awal. |
| **Narasi otomatis** | Kalimat insight di bawah setiap chart ditulis ulang oleh JavaScript mengikuti data yang sedang tampil, bukan teks statis. |

Seluruh penyaring bekerja secara gabungan. Sebagai contoh, memilih wilayah Jawa akan menampilkan 140 kejadian dengan magnitudo terbesar M 6,4 di 110 km utara Pacitan.

### 4.2 Animasi

| Animasi | Penerapan |
|---|---|
| **Count-up number** | Kelima angka kunci dianimasikan oleh fungsi `countUp()` buatan sendiri menggunakan `requestAnimationFrame` dengan easing *ease-out cubic* selama 900 ms. Animasi berjalan saat halaman dimuat maupun setiap kali penyaring diubah, sehingga perubahan nilai terlihat jelas. |
| **Animasi entrance Chart.js** | Keempat chart dianimasikan dengan `easeOutQuart` berdurasi 1.000–1.200 ms. Pada doughnut chart diaktifkan `animateRotate` dan `animateScale`. |
| **Rotasi dan perpindahan bola bumi** | Bola digambar ulang melalui `requestAnimationFrame`. Perpindahan dari satu wilayah ke wilayah berikutnya memakai easing *ease-in-out cubic* selama 1.500 ms, sedangkan saat menganggur bola hanyut perlahan dan dibatasi agar tidak keluar dari kawasan Nusantara. |
| **CSS fade-in bertahap** | Setiap blok halaman muncul naik dengan `@keyframes rise` dan `animation-delay` bertingkat, sehingga halaman terbaca berurutan dari atas ke bawah. |
| **Aksesibilitas** | Seluruh animasi CSS dimatikan otomatis bila sistem pengguna mengaktifkan `prefers-reduced-motion: reduce`. |

---

## 5. Deployment

### 5.1 Platform

Dashboard di-deploy ke **Vercel** pada paket gratis. Vercel dipilih karena proyek ini sepenuhnya statis sehingga tidak memerlukan server, proses build, maupun konfigurasi tambahan.

### 5.2 Langkah yang Dilakukan

1. Membuat repository publik di GitHub dan mengunggah seluruh berkas proyek (`index.html`, `style.css`, `app.js`, `data.js`, `README.md`).
2. Masuk ke dashboard Vercel menggunakan akun GitHub.
3. Memilih **Add New → Project**, lalu mengimpor repository yang baru dibuat.
4. Membiarkan konfigurasi pada nilai bawaan — *Framework Preset* diisi **Other**, kolom *Build Command* dan *Output Directory* dikosongkan karena proyek statis.
5. Menekan **Deploy** dan menunggu proses selesai.
6. Menguji URL hasil deployment pada browser laptop dan pada telepon genggam menggunakan jaringan seluler untuk memastikan dashboard benar-benar dapat diakses publik, bukan hanya dari jaringan lokal.

### 5.3 Hasil

**URL aktif:** https://NAMA-PROYEK.vercel.app

*[Sisipkan screenshot URL aktif di browser, dengan address bar terlihat jelas]*
*[Sisipkan screenshot tampilan di telepon genggam]*

Setiap perubahan yang didorong ke branch utama GitHub akan otomatis di-deploy ulang oleh Vercel.

---

## 6. Kesimpulan

### 6.1 Apa yang Berhasil

Dashboard berhasil dibangun dan dapat diakses publik melalui URL Vercel, memuat empat chart interaktif berbasis data nyata dari USGS, lengkap dengan tooltip, tiga jenis penyaring, toggle dataset, serta tiga bentuk animasi. Tampilan telah diuji pada layar laptop maupun telepon genggam.

Dari sisi substansi, keempat pertanyaan awal terjawab:

1. **Di mana:** Maluku mendominasi dengan 43,6% dari seluruh kejadian.
2. **Kapan:** tidak ada pola musiman; lonjakan yang terlihat merupakan rentetan gempa susulan dari satu gempa besar, bukan musim gempa.
3. **Seberapa dalam:** 76,7% gempa Indonesia berpusat dangkal di bawah 70 km, dengan median hanya 35 km.
4. **Apakah lebih dalam berarti lebih kuat:** tidak. Korelasi magnitudo dengan kedalaman hanya −0,04.

Temuan yang paling tidak kami duga adalah poin kedua. Pada awalnya lonjakan Agustus 2026 kami kira menunjukkan adanya periode rawan gempa, namun setelah data disaring per wilayah ternyata lonjakan itu berasal dari satu peristiwa tunggal. Hal ini menunjukkan pentingnya fitur penyaring: tanpa kemampuan memecah data per wilayah, kami akan menarik kesimpulan yang keliru.

### 6.2 Kendala yang Dihadapi

- **Kotak koordinat tidak mengikuti batas negara.** Unduhan awal ikut membawa 777 kejadian dari Filipina dan Timor Leste. Kami mengatasinya dengan menyaring berdasarkan nama negara pada atribut `place`.
- **Menggambar bola bumi tanpa pustaka.** Menutup poligon benua yang terpotong garis cakrawala sempat menghasilkan garis diagonal melintang di tengah bola. Kami memperbaikinya dengan mencari titik potong di cakrawala lalu menutup poligon mengikuti lengkung tepi bola, bukan dengan garis lurus.
- **Ukuran data.** Memuat 2.373 titik pada scatter plot sempat membuat halaman terasa berat. Kami memperkecil radius titik menjadi 2,6 piksel dan memecah data menjadi tiga dataset menurut kelas kedalaman agar proses penggambaran lebih ringan.
- **Pengelompokan wilayah.** Tidak tersedia kolom provinsi pada katalog USGS, sehingga gugus kepulauan harus diturunkan sendiri dari koordinat. Pendekatan ini kurang presisi untuk kejadian di perairan perbatasan.
- **Kedalaman baku.** Banyak kejadian tercatat pada kedalaman tepat 10 km atau 35 km karena merupakan nilai baku USGS. Hal ini membentuk garis-garis semu pada scatter plot yang perlu dijelaskan agar tidak disalahartikan.

### 6.3 Pengembangan bila Waktu Lebih Panjang

- Menambahkan **peta sebaran episentrum** menggunakan Leaflet agar dimensi ruang terlihat langsung, bukan hanya melalui pengelompokan wilayah.
- Mengambil data **langsung dari API USGS secara real-time** sehingga dashboard selalu mutakhir tanpa perlu memperbarui `data.js`.
- Menambahkan **pembanding data BMKG** untuk gempa bermagnitudo kecil yang tidak tercakup katalog global.
- Menyediakan **animasi lini masa** yang memutar sebaran gempa bulan demi bulan.
- Menambahkan **tombol unduh data** dalam format CSV bagi pembaca yang ingin menganalisis sendiri.

---

## Lembar Deklarasi Penggunaan AI

> *"Kami, anggota Kelompok 5 yang namanya tercantum di bawah ini, menyatakan bahwa kami **menggunakan** alat AI generatif dalam pengerjaan tugas ini. Seluruh interpretasi, insight, dan kesimpulan yang disampaikan merupakan hasil pemahaman kami sendiri."*

| No | Nama Tools AI | Bagian yang Dibantu | Bentuk Bantuan / Tujuan Prompt | Tingkat Ketergantungan |
|---|---|---|---|---|
| 1 | *(isi, misal: Claude / ChatGPT)* | *(isi, misal: Penulisan struktur HTML dan CSS)* | *(isi, misal: meminta kerangka layout dashboard yang responsif)* | Rendah / Sedang / Tinggi |
| 2 | | | | Rendah / Sedang / Tinggi |
| 3 | | | | Rendah / Sedang / Tinggi |

**Catatan pengisian:**
- Isi tabel di atas sesuai penggunaan yang sebenarnya oleh masing-masing anggota.
- Setiap baris wajib disertai **tangkapan layar percakapan** yang memperlihatkan nama platform AI, prompt yang diberikan, dan respons yang diterima.
- Screenshot dilampirkan pada halaman terakhir laporan atau dikumpulkan terpisah dalam satu berkas bernama `Screenshot_AI_[NIM]`.

---

## Daftar Pustaka

United States Geological Survey. (2026). *Earthquake Catalog — FDSN Event Web Service*. Diakses 12 Desember 2026, dari https://earthquake.usgs.gov/fdsnws/event/1/

Chart.js Contributors. (2026). *Chart.js Documentation v4.4*. Diakses 12 Desember 2026, dari https://www.chartjs.org/docs/latest/
