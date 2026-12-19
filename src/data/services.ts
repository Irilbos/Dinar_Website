import type { ClothingTerm, MakeupPackage } from "@/types/content";

export const wisuda: MakeupPackage[] = [
  {
    id: "lily",
    nama: "Lily",
    harga: 350000,
    verif: true,
    fasilitas: "Makeup dan hijab styling",
  },
  {
    id: "rose",
    nama: "Rose",
    harga: 400000,
    verif: true,
    fasilitas: "Makeup dan hairdo",
  },
  {
    id: "sakura",
    nama: "Sakura",
    harga: 500000,
    verif: true,
    fasilitas: "Makeup, hijab styling, dan kebaya",
  },
];

export const pengantin: MakeupPackage[] = [
  {
    id: "nonpaes",
    nama: "Makeup Non-Paes",
    harga: 3500000,
    verif: true,
    fasilitas:
      "Makeup pengantin, hairdo atau hijab styling, bonus softlens dan melati",
  },
  {
    id: "paes",
    nama: "Makeup Paes",
    harga: 4500000,
    verif: true,
    fasilitas:
      "Makeup pengantin dengan paes, hairdo atau hijab styling, bonus softlens dan melati",
  },
];

export const makeupAcara = [
  "Penerima tamu atau among",
  "Ibu dan keluarga",
  "Pesta",
  "Acara khusus",
  "Kebutuhan artis",
  "Makeup harian",
  "Wisuda makeup saja",
];

export const kelas = [
  "Makeup diri sendiri",
  "Makeup wisuda",
  "Makeup pengantin",
  "Perancang busana pemula",
];

export const kebutuhan = [
  "Makeup",
  "Busana",
  "Venue",
  "Catering",
  "Dekorasi",
  "Tenda",
  "Foto",
  "Video",
  "Prosesi adat",
  "MC",
  "Hiburan",
  "Sound system",
  "Lighting",
  "Undangan",
  "Penerima tamu",
  "Suvenir",
];

export const istilah: ClothingTerm[] = [
  {
    nama: "Ready to Wear",
    arti: "Siap pakai",
    penjelasan:
      "Busana yang sudah jadi, bisa dibeli dan langsung dipakai tanpa menunggu pembuatan.",
    dinar:
      "Beli Siap Pakai: koleksi ready-to-wear dan busana pengantin jual. Ukuran dan stok dicek admin.",
    tombol: "Lihat Koleksi RTW",
    link: "/katalog#rtw",
  },
  {
    nama: "Made to Order",
    arti: "Dibuat setelah dipesan",
    penjelasan:
      "Busana baru dikerjakan setelah ada pesanan, mengikuti desain dan ukuran yang disepakati.",
    dinar:
      "Sewa Baru: kebaya dibuat untuk penyewa pertama, lalu dikembalikan sesuai ketentuan sewa.",
    tombol: "Tanya Sewa Baru",
    form: "busana",
    kode: "Sewa Baru",
  },
  {
    nama: "Custom Made",
    arti: "Dibuat sesuai permintaan",
    penjelasan:
      "Model, bahan, dan ukuran mengikuti permintaanmu, dan busananya menjadi milikmu.",
    dinar:
      "Jahit Baru / Beli Custom: kebaya wisuda, among, bridesmaids, acara keluarga, hingga dress.",
    tombol: "Konsultasi Jahit Custom",
    form: "jahit",
  },
  {
    nama: "Couture Pengantin",
    arti: "Eksklusif, pengerjaan khusus",
    penjelasan:
      "Terinspirasi dari haute couture: busana eksklusif dengan detail yang dikerjakan khusus untuk satu pemakai.",
    dinar:
      "Kebaya pengantin berekor dengan full payet, dirancang lewat konsultasi desain, pengukuran, dan fitting.",
    tombol: "Konsultasi Kebaya Pengantin",
    form: "jahit",
    jenis: "Kebaya pengantin berekor",
  },
];

export const serviceHighlights = [
  {
    number: "01",
    title: "Make Up",
    description:
      "Melayani rias pengantin tradisional, modern, ataupun kontemporer. Kami juga mengerjakan makeup kebutuhan artis, kebutuhan sehari-hari, pesta, ataupun wisuda.",
    href: "/layanan/makeup",
    cta: "Lihat Layanan Makeup",
    icon: "sparkles",
  },
  {
    number: "02",
    title: "Perancang Busana",
    description:
      "Merancang desain baju kebaya yang digunakan untuk pengantin ataupun non-pengantin, dan merancang busana untuk baju sehari-hari.",
    href: "/layanan/kebaya-busana",
    cta: "Lihat Koleksi",
    icon: "scissors",
  },
  {
    number: "03",
    title: "Kelas Privat",
    description:
      "Kami mampu berbagi ilmu makeup diri sendiri, makeup wisuda, makeup pengantin, dan membuka kelas privat untuk fashion designer pemula.",
    href: "/layanan/makeup#kelas",
    cta: "Lihat kelas privat",
    icon: "sparkles",
  },
  {
    number: "04",
    title: "Konsultan Pernikahan",
    description:
      "Pengalaman lebih dari 10 tahun membuat kami berusaha memberikan edukasi dan pemahaman tentang pernikahan tradisional maupun modern.",
    href: "/paket-wedding",
    cta: "Rencanakan acara",
    icon: "heart",
  },
  {
    number: "05",
    title: "Konsultan Fashion",
    description:
      "Basic keilmuan dan akademik founder membuat Dinar Weddover mempunyai roh tentang memahami fashion.",
    href: "/tentang-dinar",
    cta: "Kenali Dinar",
    icon: "gem",
  },
  {
    number: "06",
    title: "Vendor Kolaborasi",
    description:
      "Kebutuhan wedding dan make over tidak pernah luput dari dukungan beberapa vendor. Kami siap memberikan referensi ataupun kolaborasi untuk mewujudkan sebuah event yang tak tertandingi.",
    href: "/paket-wedding",
    cta: "Jelajahi layanan",
    icon: "scissors",
  },
] as const;

export const advantages = [
  {
    title: "Up to date",
    description: "Selalu paham dan mengetahui apa yang sedang hits dan hype.",
  },
  {
    title: "Karakter",
    description: "Mantap memahami pakem tradisi adat manapun.",
  },
  {
    title: "Full service",
    description: "Mampu memberi solusi kebutuhan wedding dan make over.",
  },
] as const;
