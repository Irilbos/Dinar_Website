# Dinar Weddover — Website

Situs statis (HTML, CSS, JavaScript murni) tanpa build step dan tanpa database.
Semua konten seperti harga, paket, katalog, dan foto diatur dari satu file: `assets/data.js`.

## Menjalankan di laptop

Pintu masuknya hanya **`index.html` di folder root** (sejajar dengan folder `assets`, `katalog`, dst).

Pilih salah satu cara:

1. **Double-click `index.html`** — langsung terbuka di browser.
2. **Server lokal** (lebih mirip hosting, URL rapi):

   ```
   npx serve .
   ```

   lalu buka alamat yang muncul (biasanya http://localhost:3000).
3. Ekstensi **Live Server** di VS Code: klik kanan `index.html` → *Open with Live Server*.

> `npm run dev` belum tersedia karena proyek ini tidak punya `package.json`.

Banyaknya file `index.html` bukan duplikat: setiap folder adalah satu halaman, dan
`index.html` di dalamnya adalah halamannya. Contoh: `katalog/index.html` = halaman
Katalog, sedangkan `index.html` di root = Beranda. Di hosting, nama `index.html`
otomatis jadi URL bersih, misalnya `dinarweddover.com/katalog/`.

## Struktur folder

```
Dinar utero/
├─ index.html                  Beranda (pintu masuk)
├─ README.md                   Dokumentasi ini
├─ assets/
│  ├─ style.css                Seluruh tampilan
│  ├─ app.js                   Logika render halaman
│  ├─ data.js                  SEMUA konten: kontak, harga, paket, katalog, foto
│  └─ foto/                    Tempat semua foto (belum diisi)
├─ tentang-dinar/index.html    Tentang Dinar
├─ layanan/
│  ├─ makeup/index.html        Layanan makeup
│  └─ kebaya-busana/index.html Layanan kebaya & busana
├─ katalog/index.html          Katalog koleksi
├─ paket-wedding/index.html    Paket wedding
├─ price-list/index.html       Price list
└─ kontak/index.html           Kontak & booking
```

## Mengubah konten

Semua perubahan konten dilakukan di `assets/data.js`:

| Bagian | Isi |
|---|---|
| `kontak` | WhatsApp, email, alamat, Instagram |
| `foto` | Foto hero, profil, fitting, studio, dan karya |
| `wisuda`, `pengantin` | Paket makeup |
| `wedding`, `bundling` | Paket wedding dan bundling |
| `payet` | Harga payet minimalis / full |
| `paketBusana`, `sewaItem`, `jahit` | Daftar harga kebaya & busana |
| `katalog` | Item katalog (kode, kategori, transaksi, harga, foto) |
| `looks` | Galeri look makeup pengantin |
| `istilah`, `kebutuhan` | Teks istilah busana dan daftar kebutuhan acara |

### Aturan harga

- `harga: 350000` → tampil `Rp350.000` jika `verif: true`.
- `verif: false` → pengunjung melihat "Cek Harga" / "Minta Penawaran".
- `tayang: false` → item disembunyikan dari halaman.
- `mulai: true` → tampil "Mulai Rp…".
- Tulis angka tanpa titik dan tanpa "Rp" (contoh: `350000`, bukan `"Rp350.000"`).

### Menambah foto

1. Simpan file ke `assets/foto/`.
2. Nama file huruf kecil, tanpa spasi (contoh: `sp-01.jpg`).
3. Isi field `foto` dengan nama file tersebut, misalnya `foto: "sp-01.jpg"`.
4. Biarkan kosong (`""`) jika belum ada — situs menampilkan placeholder.
5. Rekomendasi: sisi terpanjang ±1200 px, format JPG/WebP, ukuran di bawah 300 KB.

Catatan: `looks` memakai array (`foto: ["a.jpg", "b.jpg"]`); foto pertama menjadi foto utama.

## Menambah halaman baru

1. Buat folder baru (misalnya `galeri/`) lalu `galeri/index.html`.
2. Salin pola dari halaman yang sudah ada.
3. Sesuaikan `SITE_ROOT` di bagian bawah file:
   - halaman root → `""`
   - satu level (`katalog/`) → `"../"`
   - dua level (`layanan/makeup/`) → `"../../"`
4. Tambahkan link menu di semua halaman bila perlu.

## Deploy

Upload seluruh isi folder ini ke hosting statis (cPanel, Netlify, Vercel, atau GitHub Pages).
Tidak ada proses build. Pastikan `assets/` ikut ter-upload.
