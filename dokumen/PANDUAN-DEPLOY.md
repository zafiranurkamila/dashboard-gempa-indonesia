# Panduan Deployment

Status terkini dan langkah yang tersisa.

## 1. Repository GitHub (SUDAH SELESAI)

Repo publik sudah dibuat dan seluruh berkas sudah di-push.

| | |
|---|---|
| URL | https://github.com/zafiranurkamila/dashboard-gempa-indonesia |
| Visibilitas | Public |
| Branch | `main` |

Seluruh commit tercatat atas nama akun GitHub kelompok sendiri. Tidak ada contributor lain yang ikut tercatat.

Untuk mendorong perubahan berikutnya, cukup jalankan tiga perintah ini dari dalam folder proyek:

```
git add -A
git commit -m "pesan perubahan"
git push
```

## 2. Deployment Vercel (SISA TUGAS)

1. Buka https://vercel.com lalu klik **Log In**, pilih **Continue with GitHub**
2. Di dashboard klik **Add New...** lalu **Project**
3. Cari `dashboard-gempa-indonesia`, klik **Import**
   Bila repo tidak muncul, klik dulu **Adjust GitHub App Permissions** dan izinkan repo tersebut
4. Pada halaman konfigurasi, jangan ubah apa pun:

| Kolom | Isi |
|---|---|
| Framework Preset | Other |
| Root Directory | `./` |
| Build Command | kosongkan |
| Output Directory | kosongkan |
| Install Command | kosongkan |

5. Klik **Deploy** lalu tunggu kira-kira satu menit
6. Opsional: buka **Settings** lalu **Domains** untuk mengganti alamat menjadi `peta-guncangan-kelompok5.vercel.app`

Proyek ini statis murni sehingga tidak ada proses build yang bisa gagal. Bila muncul error, hampir pasti ada kolom pada langkah 4 yang terisi.

Setelah tersambung, setiap `git push` berikutnya otomatis memicu deployment ulang.

## 3. Mengisi URL ke Dokumen (SISA TUGAS)

Setelah URL Vercel jadi, ganti teks `https://NAMA-PROYEK.vercel.app` pada empat tempat berikut:

| Berkas | Baris |
|---|---|
| `README.md` | bagian Demo |
| `dokumen/LAPORAN.md` | halaman identitas dan bagian 5 Deployment |
| `dokumen/SLIDE.md` | slide 1 dan slide 8 |

## 4. Pemeriksaan Sebelum Dikumpulkan

| Hal yang dicek | Keterangan |
|---|---|
| URL publik terbuka dari perangkat lain | Coba buka lewat data seluler, bukan wifi yang sama |
| Keempat chart tampil | Bar, line, doughnut, scatter |
| Tooltip muncul | Arahkan kursor ke salah satu batang |
| Filter bekerja | Ubah wilayah, seluruh grafik ikut berubah |
| Animasi berjalan | Angka menghitung naik saat halaman dimuat |
| Tampilan ponsel rapi | Buka URL lewat ponsel langsung |
| Screenshot bukti deployment | Harus memperlihatkan address bar berisi URL Vercel, bukan localhost |

Screenshot localhost tidak diterima sebagai bukti deployment dan membuat komponen tersebut bernilai nol.
