import type {
  Highlight,
  PayetItem,
  RentalItem,
  SewingPrice,
} from "@/types/content";

export const jahit: SewingPrice[] = [
  { nama: "Kebaya", harga: 350000, verif: true },
  { nama: "Kebaya furing", harga: 500000, verif: true },
  {
    nama: "Kebaya pengantin panjang berekor",
    harga: 1500000,
    verif: true,
  },
  { nama: "Dress pesta pendek", harga: 500000, verif: true },
  { nama: "Dress pesta panjang", harga: 675000, verif: true },
  { nama: "Bustier atau kamisol", harga: null, verif: false },
  { nama: "Rok jarik, wiru, atau songket", harga: null, verif: false },
  { nama: "Celana", harga: 250000, verif: true },
  { nama: "Kemeja STF", harga: 350000, verif: true },
  { nama: "Kemeja furing", harga: 650000, verif: true },
  { nama: "Jas", harga: 850000, verif: true },
  { nama: "Setelan jas", harga: 1100000, verif: true },
  { nama: "Vest atau rompi", harga: 250000, verif: true },
  { nama: "Basofi standar", harga: 500000, verif: true },
  { nama: "Basofi premium", harga: 850000, verif: true },
];

export const payet: PayetItem[] = [
  { nama: "Kebaya pendek", minimalis: 350000, full: "tanya" },
  { nama: "Kebaya panjang", minimalis: 750000, full: 2500000 },
  { nama: "Dress", minimalis: 750000, full: null },
  { nama: "Kebaya berekor", minimalis: null, full: 5000000 },
  { nama: "Wedding gown", minimalis: null, full: 7500000 },
  { nama: "Beskap atau basofi", minimalis: 850000, full: 2500000 },
];

export const sewaItem: RentalItem[] = [
  {
    nama: "Kebaya pengantin wanita akad",
    harga: 2500000,
    verif: false,
    mulai: true,
    published: true,
  },
  {
    nama: "Kebaya pengantin wanita resepsi",
    harga: 2500000,
    verif: false,
    mulai: true,
    published: true,
  },
  {
    nama: "Jas pria",
    harga: 800000,
    verif: false,
    mulai: true,
    published: true,
  },
  {
    nama: "Basofi pria",
    harga: 800000,
    verif: false,
    mulai: true,
    published: true,
  },
  {
    nama: "Kebaya untuk 2 ibu",
    harga: 750000,
    verif: false,
    mulai: true,
    published: true,
  },
  {
    nama: "Jas atau basofi untuk 2 bapak",
    harga: 600000,
    verif: false,
    mulai: true,
    published: true,
  },
  {
    nama: "Kebaya untuk 2 penerima tamu perempuan",
    harga: 600000,
    verif: false,
    mulai: true,
    published: true,
  },
  {
    nama: "Jas atau basofi untuk 2 penerima tamu laki-laki",
    harga: 400000,
    verif: false,
    mulai: true,
    published: true,
  },
];

export const highlights: Highlight[] = [
  {
    label: "Paket Wisuda Lily",
    price: { harga: 350000, verif: true },
    href: "/layanan/makeup#wisuda",
    detail: "Makeup dan hijab styling.",
    source: "package:makeup-wisuda-lily",
  },
  {
    label: "Makeup Pengantin Non-Paes by Owner",
    price: { harga: 3500000, verif: true },
    href: "/layanan/makeup#pengantin",
    detail: "Makeup pengantin, hairdo atau hijab styling, bonus softlens dan melati.",
    source: "package:makeup-pengantin-nonpaes",
  },
  {
    label: "Wedding Package Silver by Owner",
    price: { harga: 7500000, verif: true },
    href: "/paket-wedding#by-owner",
    detail: "Akad atau resepsi.",
    source: "package:wedding-silver",
  },
  {
    label: "Jasa Jahit Kebaya",
    price: { harga: jahit[0].harga, verif: jahit[0].verif, mulai: true },
    href: "/layanan/kebaya-busana#jahit",
    detail: "Harga mulai; rincian mengikuti model dan pengerjaan.",
    source: "pricing:jahit:Kebaya",
  },
];

export const sewingInfo = {
  cards: [
    {
      title: "Jahit minimal 2 minggu",
      body: "Menyesuaikan antrean.",
    },
    {
      title: "Payet minimal 3 minggu",
      body: "Mengikuti luas area pengerjaan.",
    },
    {
      title: "DP 50%",
      body: "Dibayar saat pengukuran dan desain dikonfirmasi. Pelunasan saat fitting pertama, atau saat final fitting untuk pesanan wedding.",
    },
  ],
  note: "Ketentuan ini berlaku untuk jasa jahit dan payet. Pengerjaan ekspres dan kain yang sudah berpayet dapat dikenakan biaya tambahan.",
};
