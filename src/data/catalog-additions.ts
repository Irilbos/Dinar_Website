import type { CatalogItem } from "@/types/content";

/**
 * Koleksi tambahan yang diambil dari arsip foto Dinar.
 *
 * Harga dan rating sengaja dikosongkan sampai admin mengonfirmasi angkanya.
 * Item di sini tidak ikut dikunci oleh pemeriksaan parity `legacy/`; arsip
 * katalog lama tetap utuh di `catalog.ts`.
 */
export const catalogAdditions: CatalogItem[] = [
  {
    kode: "SP-05",
    nama: "Gaun Pengantin Putih Modern",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "gaun-pengantin-putih-modern.jpg",
  },
  {
    kode: "SP-06",
    nama: "Gaun Pengantin Putih Melati",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "gaun-pengantin-putih-melati.jpg",
  },
  {
    kode: "SP-07",
    nama: "Kebaya Pengantin Putih Adat",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-pengantin-putih-adat.jpg",
  },
  {
    kode: "SP-08",
    nama: "Kebaya Pengantin Merah Klasik",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-pengantin-merah-klasik.jpg",
  },
  {
    kode: "SP-09",
    nama: "Kebaya Pengantin Hijau Velvet",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-pengantin-hijau-velvet.jpg",
  },
  {
    kode: "SP-10",
    nama: "Kebaya Pengantin Merah Modern",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-pengantin-merah-modern.jpg",
  },
  {
    kode: "SP-11",
    nama: "Gaun Pengantin Champagne",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "gaun-pengantin-champagne.jpg",
  },
  {
    kode: "SP-12",
    nama: "Kebaya Pengantin Pink Mahkota",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-pengantin-pink-mahkota.jpg",
  },
  {
    kode: "SP-13",
    nama: "Kebaya Pengantin Merah Adat",
    kategori: "pengantin",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-pengantin-merah-adat.jpg",
  },
  {
    kode: "AM-01",
    nama: "Kebaya Hijab Merah Batik",
    kategori: "among",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-hijab-merah-batik.jpg",
  },
  {
    kode: "KW-02",
    nama: "Kebaya Hijab Biru",
    kategori: "wisuda",
    transaksi: "sewa",
    harga: null,
    verif: false,
    foto: "kebaya-hijab-biru.jpg",
  },
  {
    kode: "RTW-05",
    nama: "Busana Muslim Hitam",
    kategori: "rtw",
    transaksi: "beli",
    harga: null,
    verif: false,
    foto: "busana-muslim-hitam.jpg",
  },
];
