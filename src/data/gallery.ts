import type { EditorialImage, Look, Work } from "@/types/content";

export const works: Work[] = [
  { judul: "Karya Dinar 01", foto: "karya-01.jpg" },
  { judul: "Karya Dinar 04", foto: "karya-04.jpg", tayang: false },
  { judul: "Karya Dinar 05", foto: "karya-05.jpg" },
  { judul: "Karya Dinar 06", foto: "karya-06.jpg" },
  { judul: "Karya Dinar 07", foto: "karya-07.jpg", tayang: false },
  { judul: "Karya Dinar 08", foto: "karya-08.jpg" },
];

export const looks: Look[] = [
  { nama: "Busana Adat Pink", foto: ["karya-01.jpg"] },
  { nama: "Gaun Pengantin Putih", foto: ["karya-04.jpg"] },
  { nama: "Busana Adat Merah", foto: ["karya-05.jpg"] },
  { nama: "Gaun Pengantin Gold", foto: ["karya-06.jpg"] },
  { nama: "Busana Adat Hijau", foto: ["karya-07.jpg"] },
  { nama: "Kebaya Hijab Biru", foto: ["karya-08.jpg"] },
  { nama: "Proses Makeup Pengantin", foto: ["katalog-05.jpg"] },
  { nama: "Kebaya Merah", foto: ["katalog-06.jpg"] },
  { nama: "Busana Pengantin Merah", foto: ["katalog-07.jpg"] },
  { nama: "Kebaya Hijab Merah", foto: ["katalog-08.jpg"] },
];

export const imagePath = (file: string) => `/images/${file}`;

export const image = (file: string, alt: string): EditorialImage => ({
  src: imagePath(file),
  alt,
});

export const editorialImages = {
  heroMain: image(
    "karya-06.jpg",
    "Pengantin dengan busana putih dan sentuhan emas di pelaminan, riasan Dinar Weddover Malang",
  ),
  heroDetail: image(
    "katalog-04.jpg",
    "Close-up riasan pengantin dengan mahkota kristal dan busana pink",
  ),
  aboutMain: image(
    "karya-05.jpg",
    "Proses merias pengantin dengan kebaya merah bersama Dinar Weddover",
  ),
  aboutDetail: image(
    "katalog-05.jpg",
    "Sesi makeup pengantin di depan cermin bersama perias Dinar Weddover",
  ),
  cta: image(
    "katalog-08.jpg",
    "Pengantin berhijab merah dengan tirai merah, riasan Dinar Weddover",
  ),
  tentangHero: image(
    "katalog-03.jpg",
    "Pengantin dengan mahkota dan rangkaian melati, riasan pengantin Dinar",
  ),
  makeupHero: image(
    "karya-04.jpg",
    "Pengantin dengan gaun putih dan tiara, makeup pengantin Dinar Weddover",
  ),
  makeupDetail: image(
    "katalog-04.jpg",
    "Detail riasan pengantin dengan mahkota kristal dan busana pink",
  ),
  makeupGallery: image(
    "katalog-03.jpg",
    "Riasan pengantin dengan sentuhan melati dan busana putih",
  ),
  kebayaHero: image(
    "katalog-06.jpg",
    "Pengantin dengan kebaya merah penuh payet, riasan Dinar Weddover",
  ),
  kebayaDetail: image(
    "karya-07.jpg",
    "Busana adat hijau dengan detail emas dan rangkaian melati",
  ),
  kebayaProcess: image(
    "katalog-05.jpg",
    "Proses fitting dan rias pengantin di studio Dinar Weddover",
  ),
  katalogHero: image(
    "katalog-02.jpg",
    "Pengantin dengan mahkota adat dan busana putih, koleksi Dinar Weddover",
  ),
  weddingHero: image(
    "katalog-01.jpg",
    "Pengantin dengan mahkota putih dan busana adat, paket wedding Dinar",
  ),
  weddingDetail: image(
    "katalog-07.jpg",
    "Pengantin dengan busana merah dan kipas, riasan Dinar Weddover",
  ),
  contactHero: image(
    "katalog-07.jpg",
    "Pengantin dengan busana merah modern, riasan Dinar Weddover",
  ),
  gallery: [
    image(
      "karya-01.jpg",
      "Pengantin dengan hiasan kepala emas dan busana adat pink",
    ),
    image(
      "karya-05.jpg",
      "Perias Dinar merias pengantin dengan kebaya merah",
    ),
    image(
      "karya-06.jpg",
      "Pengantin dalam balutan busana putih dan emas di pelaminan",
    ),
    image(
      "karya-08.jpg",
      "Pengantin berhijab biru dengan kebaya dan aksen bunga",
    ),
    image(
      "katalog-06.jpg",
      "Pengantin dengan kebaya merah penuh payet",
    ),
    image(
      "katalog-08.jpg",
      "Pengantin berhijab merah di antara tirai merah",
    ),
  ],
};
