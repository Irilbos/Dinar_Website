# Dinar Weddover

Website editorial dan CMS untuk Dinar Weddover, atelier makeup, kebaya, dan
wedding di Malang. Dibangun dengan Next.js App Router, React, TypeScript, dan
Supabase. Formulir konsultasi tetap disiapkan di browser dan dikirim oleh
pengunjung melalui WhatsApp; situs ini tidak menyimpan data formulir atau
memproses pembayaran online.

## Persyaratan

- Node.js 22.x
- npm

## Menjalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Perintah pemeriksaan dan produksi:

```bash
npm run lint
npm run typecheck
npm run data:check
npm run build
npm run start
```

`npm run start` menyajikan hasil build produksi; jalankan sesudah `npm run build`.
`npm run data:check` membandingkan data TypeScript dengan salinan sumber statis
di `legacy/assets/data.js`.

## Halaman

- `/` — beranda dan cuplikan layanan
- `/tentang-dinar/` — atelier, cara kerja, dan nilai layanan
- `/layanan/makeup/` — makeup pengantin, wisuda, acara, dan kelas
- `/layanan/kebaya-busana/` — sewa, sewa baru, ready-to-wear, jahit, dan istilah
- `/katalog/` — katalog dengan kategori, pencarian, pengurutan, dialog detail, serta hash link
- `/paket-wedding/` — paket makeup/busana, bundling, dan layanan wedding organizer
- `/price-list/` — harga jahit, payet, sewa item, dan paket busana
- `/kontak/` — informasi kontak dan enam jenis formulir konsultasi

URL lama berakhiran `/index.html` dialihkan permanen ke URL App Router yang
sesuai. Semua halaman menggunakan trailing slash.

## Mengubah konten

Data utama berada di `src/data/`:

- `site.ts` — kontak, navigasi, testimoni sumber, dan identitas situs
- `services.ts` — paket makeup, istilah busana, layanan, dan kebutuhan acara
- `packages.ts` — paket wedding, bundling, dan paket sewa busana
- `pricing.ts` — jahit, payet, sewa per item, dan ringkasan ketentuan jahit
- `catalog.ts` — katalog busana dan kategori
- `catalog-additions.ts` — koleksi tambahan dari aset foto terbaru
- `public-listings.ts` — harga publik tambahan, Paket Wedding/Wisuda, dan katalog makeup
- `gallery.ts` — karya, looks, foto editorial, dan teks alternatif

Setelah mengubah data bisnis, jalankan `npm run data:check`. Skrip parity
memastikan semua bidang sumber dan urutannya tetap sama; metadata tambahan
seperti harga publik dan rating dapat disimpan tanpa mengubah arsip.

### Aturan harga

- Harga ditampilkan jika `verif: true` atau `published: true`, dan `harga`
  berupa angka.
- `published: true` menandai harga yang tercantum pada website publik Dinar;
  angka tersebut tetap berbeda dari status verifikasi sumber. Harga akhir,
  jadwal, dan ketersediaan dikonfirmasi admin.
- Jika harga tidak terverifikasi dan tidak tercantum secara publik, pengunjung
  melihat “Cek Harga” atau “Minta Penawaran”; angka internal tetap dipertahankan.
- `tayang: false` menyembunyikan karya dari tampilan yang menghormati status itu.
- `mulai: true` memberi awalan “Mulai” pada harga yang ditampilkan.
- Untuk tabel payet, angka selalu ditampilkan sebagai “Mulai Rp…”, `"tanya"`
  sebagai “Minta Penawaran”, dan `null` tidak ditawarkan.
- BL-01 tetap satu-satunya katalog dengan harga `verif: true` pada sumber arsip.
- Urutan katalog dapat dipilih berdasarkan kategori/kode, nama, atau harga;
  harga terverifikasi selalu mendahului harga yang belum terverifikasi.
- KW-01, BH-01, dan BW-01 disembunyikan dari katalog publik tanpa menghapus
  data sumbernya.

Harga dan rating katalog yang ditampilkan berasal dari website Dinar yang
diaudit; jangan menambah ulasan, stok, atau detail layanan yang tidak tercantum
atau belum dikonfirmasi.

## Foto dan aset

Foto Dinar yang dipakai situs berada di `public/images/`. Gunakan nama file
huruf kecil tanpa spasi, lalu rujuk dari `src/data/gallery.ts` atau properti
`foto` katalog. BH-01, BW-01, dan BL-01 dari arsip lama tidak memiliki foto
produk khusus; pemetaan pendekatan ada di `catalogPhotoFallbacks` pada
`src/data/catalog.ts`. BH-01 dan BW-01 disembunyikan dari katalog publik, tetapi
data dan pemetaannya dipertahankan; BL-01 tetap ditampilkan. Foto katalog lain
yang belum tersedia menggunakan `public/images/notdone.png`; foto editorial yang
belum tersedia memakai placeholder bawaan, bukan tautan rusak atau stok foto.

Hero beranda memakai `public/images/dinar-hero.png` sebagai latar utama.
Foto katalog tambahan dipetakan pada `src/data/catalog-additions.ts`; foto
`karya` dan katalog lama tetap tersimpan dan dapat digunakan pada bagian lain.

Alt text foto editorial disimpan bersama pemetaan foto di `gallery.ts`. Untuk
menghasilkan ulang gambar Open Graph dari foto Dinar lokal:

```bash
node scripts/generate-og.mjs
```

Favicon dan metadata sosial tersedia dari `src/app/icon.svg` dan
`public/og/dinar-weddover.jpg`.

## Struktur kode

```text
src/
  app/          Halaman, layout, metadata, sitemap, robots, CSS
  components/   Navigasi, formulir, katalog, UI, dan structured data
  data/         Konten bisnis dan pemetaan media
  lib/          Harga, SEO, URL WhatsApp, formulir, helper
  types/        Tipe domain
public/
  images/       Foto Dinar untuk website
  og/           Gambar berbagi sosial
legacy/         Snapshot website statis sebelum migrasi
scripts/        Pemeriksaan parity dan generator Open Graph
```

## Formulir konsultasi

Enam tipe formulir (makeup wisuda/acara, makeup pengantin, busana, jahit/payet,
wedding, dan kelas) memvalidasi isian di browser, menyusun ringkasan bahasa
Indonesia, lalu menawarkan salin pesan atau membuka WhatsApp Dinar di
`6285933133126`. Pengguna tetap menekan tombol kirim di WhatsApp. Data formulir
tidak disimpan atau dikirim ke server situs.

## Deploy ke Vercel

1. Import repository `Irilbos/Dinar_Website` ke Vercel.
2. Pilih root directory repository (folder project sudah di root).
3. Pilih Node.js 22.x pada pengaturan proyek.
4. Biarkan framework preset Next.js dan perintah build `npm run build`.
5. Tambahkan `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   dan `NEXT_PUBLIC_SITE_URL` pada environment yang digunakan.
6. Jangan menambahkan `SUPABASE_SERVICE_ROLE_KEY` ke Vercel atau kode browser.
   Kunci service role hanya untuk skrip administrasi lokal yang dijalankan
   pemilik proyek.
7. Hubungkan domain hanya melalui pengaturan deployment yang dikelola pemilik.

Build dapat diperiksa lokal dengan `npm run build`; situs memakai Next Image dan
optimasi gambar Next.js, static generation untuk halaman konten, sitemap,
robots metadata, Open Graph, dan LocalBusiness/WebSite structured data.

## CMS Supabase

CMS tersedia di `/admin/`. Akses memerlukan akun Supabase Auth yang tercatat
di `admin_profiles`; role publik tidak dapat membaca tabel konten secara
langsung. Konten publik disediakan melalui view yang hanya mengekspos data
yang diterbitkan. Dashboard juga menyediakan pengelolaan halaman, katalog,
layanan, paket, harga, metadata SEO, pengaturan situs, navigasi, testimoni,
beranda, aktivitas, serta pustaka media.

Untuk menyiapkan proyek baru:

1. Salin `.env.example` menjadi `.env.local` dan isi URL, publishable key, dan
   URL situs. Jangan menaruh service-role key pada variabel `NEXT_PUBLIC_*`.
2. Jalankan SQL pada
   `supabase/migrations/20261218000000_cms_schema.sql` di SQL Editor Supabase.
   Skrip ini membuat tabel, view publik, kebijakan RLS, dan bucket media.
3. Atur `SUPABASE_SERVICE_ROLE_KEY` secara lokal pada `.env.local`, lalu jalankan
   `npm run cms:seed` untuk mengisi konten yang sudah ada dan mengunggah media.
   Seed dapat dijalankan ulang dan tidak menimpa data yang telah ada.
4. Jalankan `npm run cms:bootstrap-admin` secara lokal untuk mengundang
   `admin@dinarweddover.com`. Terima undangan melalui email sebelum login.
   Skrip menghasilkan kata sandi sementara hanya setelah provisioning berhasil;
   ubah kata sandi setelah login pertama.
5. Jalankan pemeriksaan dan build sebelum deploy. Setel hanya tiga variabel
   publik pada hosting; kunci service role tidak diperlukan oleh aplikasi
   publik.

`SUPABASE_SERVICE_ROLE_KEY` memberi akses administratif penuh dan tidak boleh
disimpan di Git, dibagikan lewat chat, atau dikirim ke browser. Jika kunci
pernah terekspos, rotasi melalui Supabase sebelum melanjutkan.

## Arsip

`legacy/` berisi snapshot sumber statis sebelum migrasi. Jangan jadikan file di
arsip sebagai konten produksi; sumber aplikasi aktif berada di `src/`.
