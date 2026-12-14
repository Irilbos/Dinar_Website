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
    title: "Makeup Wisuda & Acara",
    description:
      "Pilih makeup dengan hijab styling, hairdo, atau kebaya untuk wisudamu. Kami juga melayani rias untuk keluarga, penerima tamu, dan acara khusus.",
    href: "/layanan/makeup#wisuda",
    cta: "Lihat Paket Makeup",
    icon: "sparkles",
  },
  {
    number: "02",
    title: "Makeup Pengantin",
    description:
      "Tentukan look yang sesuai dengan karakter, busana, dan rangkaian acaramu. Tersedia rias paes dan non-paes by Owner.",
    href: "/layanan/makeup#pengantin",
    cta: "Lihat Makeup Pengantin",
    icon: "crown",
  },
  {
    number: "03",
    title: "Perancang Busana",
    description:
      "Rancang kebaya pengantin atau non-pengantin dan busana sehari-hari. Tersedia sewa koleksi, sewa baru, ready-to-wear, serta jahit custom.",
    href: "/layanan/kebaya-busana",
    cta: "Lihat Koleksi",
    icon: "scissors",
  },
  {
    number: "04",
    title: "Paket Wedding",
    description:
      "Temukan paket rias dan busana untuk akad atau resepsi, serta bundling dengan foto, video, tenda, dan dekorasi.",
    href: "/paket-wedding",
    cta: "Bandingkan Paket",
    icon: "heart",
  },
  {
    number: "05",
    title: "Kelas Privat",
    description:
      "Berbagi ilmu makeup diri sendiri, makeup wisuda, makeup pengantin, serta kelas privat bagi perancang busana pemula.",
    href: "/layanan/makeup#kelas",
    cta: "Lihat kelas privat",
    icon: "sparkles",
  },
  {
    number: "06",
    title: "Konsultan Pernikahan",
    description:
      "Pengalaman lebih dari 10 tahun untuk memberi edukasi dan pemahaman tentang pernikahan tradisional maupun modern.",
    href: "/paket-wedding",
    cta: "Rencanakan acara",
    icon: "heart",
  },
  {
    number: "07",
    title: "Konsultan Fashion",
    description:
      "Keilmuan dan latar akademik founder membentuk cara Dinar memahami fashion.",
    href: "/tentang-dinar",
    cta: "Kenali Dinar",
    icon: "gem",
  },
  {
    number: "08",
    title: "Kolaborasi Vendor",
    description:
      "Dukungan, referensi, dan kolaborasi vendor untuk mewujudkan kebutuhan wedding dan make over.",
    href: "/paket-wedding",
    cta: "Jelajahi layanan",
    icon: "scissors",
  },
] as const;

export const advantages = [
  {
    title: "Up to date",
    description: "Selalu memahami tren dan hal-hal yang sedang diminati.",
  },
  {
    title: "Paham karakter adat",
    description: "Memahami karakter dan pakem tradisi berbagai adat.",
  },
  {
    title: "Full service",
    description:
      "Membantu merangkai kebutuhan wedding dan make over dalam satu layanan.",
  },
] as const;
