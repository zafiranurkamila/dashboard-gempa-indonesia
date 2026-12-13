# Panduan GitHub + Vercel: Kelompok 5

Dikerjakan oleh salah satu anggota saja, sisanya cukup jadi collaborator.


## Bagian 1: Naikkan ke GitHub

### 1. Buat repository

Buka https://github.com/new

| Kolom | Isi |
|---|---|
| Repository name | `dashboard-gempa-indonesia` |
| Description | `Dashboard visualisasi data interaktif gempa bumi Indonesia 2024-2026 - Proyek Akhir Visualisasi Data` |
| Visibility | **Public** (wajib, sesuai ketentuan tugas) |
| Add a README | **Jangan dicentang** (README sudah ada di folder) |

Klik **Create repository**.

### 2. Push dari laptop

Buka PowerShell di folder proyek, lalu jalankan perintah berikut satu per satu.
Ganti `USERNAME` dengan username GitHub kalian.

```powershell
cd "C:\Users\zafir\Downloads\Semester7\visdat\dashboard-gempa"
```

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Dashboard visualisasi gempa bumi Indonesia 2024-2026"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/USERNAME/dashboard-gempa-indonesia.git
```

```powershell
git push -u origin main
```

Kalau diminta login, pilih **Sign in with your browser**.

### 3. Tambahkan anggota lain sebagai collaborator

Repo → **Settings** → **Collaborators** → **Add people** → masukkan username GitHub tiap anggota.
Ini penting supaya terlihat bahwa proyek dikerjakan bersama.

> **Catatan:** commit dibuat atas nama akun GitHub kalian sendiri. Tidak ada contributor lain yang ikut tercatat.


## Bagian 2: Deploy ke Vercel

1. Buka https://vercel.com → **Sign Up** → **Continue with GitHub**.
2. Di dashboard Vercel, klik **Add New...** → **Project**.
3. Cari repo `dashboard-gempa-indonesia` → klik **Import**.
4. Pada halaman konfigurasi, biarkan semuanya apa adanya:

   | Kolom | Isi |
   |---|---|
   | Framework Preset | **Other** |
   | Root Directory | `./` |
   | Build Command | **kosongkan** |
   | Output Directory | **kosongkan** |
   | Install Command | **kosongkan** |

5. Klik **Deploy**, tunggu kira-kira satu menit.
6. Setelah muncul layar ucapan selamat, klik **Continue to Dashboard** → salin URL-nya.

### Mengganti nama URL

Project → **Settings** → **Domains** → ubah jadi misalnya:

```
peta-guncangan-kelompok5.vercel.app
```


## Bagian 3: Wajib diuji sebelum presentasi

- [ ] Buka URL di **laptop**, keempat chart muncul
- [ ] Buka URL di **HP memakai kuota, bukan WiFi kampus**, ini bukti benar-benar online
- [ ] Coba **filter wilayah**, **filter tahun**, dan **slider magnitudo**, semua angka ikut berubah
- [ ] **Hover/ketuk chart**, tooltip muncul
- [ ] **Klik legenda** pada line chart, garis hilang lalu muncul lagi
- [ ] Minta **satu teman di luar kelompok** membuka URL-nya


## Bagian 4: Jangan lupa diperbarui

Setelah URL jadi, ganti teks `https://NAMA-PROYEK.vercel.app` dan `https://github.com/zafiranurkamila/dashboard-gempa-indonesia` di tiga berkas:

1. `README.md`
2. `dokumen/LAPORAN.md`
3. `dokumen/SLIDE.md`

Lalu push ulang:

```powershell
git add . ; git commit -m "Perbarui URL dashboard" ; git push
```

Vercel akan otomatis deploy ulang setiap kali ada push ke `main`.


## Checklist Pengumpulan

| Dokumen | Status | Kapan |
|---|---|---|
| Link URL dashboard | | Hari 14, harus live |
| Repository GitHub publik | | Hari 14 pagi |
| README.md | | sudah ada, tinggal isi URL |
| Laporan PDF 4 sampai 6 halaman | | Hari 14 pagi ke LMS |
| Slide presentasi maks. 8 slide | | saat presentasi |
| Lembar deklarasi AI + screenshot prompt | | menyatu di laporan |
