import type {
  BundlingPackage,
  ClothingRentalPackage,
  WeddingPackage,
} from "@/types/content";

export const wedding: WeddingPackage[] = [
  {
    id: "silver",
    nama: "Silver",
    harga: 7500000,
    verif: true,
    rangkaian: "Akad atau resepsi",
    fasilitas: [
      "Makeup pengantin",
      "Hairdo atau hijab",
      "Sepasang busana pengantin",
      "Rangkaian melati",
    ],
  },
  {
    id: "gold",
    nama: "Gold",
    harga: 10500000,
    verif: true,
    rangkaian: "Akad dan resepsi",
    fasilitas: [
      "Makeup pengantin",
      "Hairdo atau hijab",
      "Dua pasang busana pengantin",
      "Softlens normal",
      "Rangkaian melati",
    ],
  },
  {
    id: "platinum",
    nama: "Platinum",
    harga: 14000000,
    verif: true,
    rangkaian: "Siraman, midodareni, akad, dan resepsi",
    fasilitas: [
      "Makeup pengantin",
      "Hairdo atau hijab",
      "Busana untuk midodareni, akad, dan resepsi",
      "Softlens normal",
      "Rangkaian melati",
      "Bonus prosesi temu manten",
    ],
  },
];

export const bonusWedding =
  "Semua paket mencantumkan bonus makeup dan busana keluarga serta pendamping. Admin merinci cakupan untuk dua bapak dan dua ibu, serta jumlah dan fasilitas pagar ayu dan pagar bagus.";

export const bundling: BundlingPackage[] = [
  {
    id: "jatuhcinta",
    nama: "Jatuh Cinta",
    harga: 14000000,
    verif: true,
    rangkaian: "Akad dan resepsi: rias, busana, foto, dan video",
    rincian: [
      [
        "Rias & busana",
        "Makeup pengantin, hairdo atau hijab, dua pasang busana pengantin, softlens normal, rangkaian melati, serta bonus makeup dan busana keluarga dan pendamping sesuai rincian penawaran",
      ],
      ["Kru", "Satu fotografer dan satu videografer"],
      ["Jam liputan", "Mulai makeup akad hingga maksimal pukul 20.00"],
      [
        "Album & video",
        "Album magnetik 100 foto dan video cinematic highlight 3–5 menit",
      ],
      ["Penyerahan file", "Seluruh file lewat flashdisk dan Google Drive"],
    ],
  },
  {
    id: "ikatanhati",
    nama: "Ikatan Hati",
    harga: null,
    verif: false,
    rangkaian:
      "Akad dan resepsi: rias, busana, dokumentasi, tenda, dan dekorasi",
    rincian: [
      [
        "Rias & busana",
        "Makeup pengantin, hairdo atau hijab, dua pasang busana pengantin, softlens normal, rangkaian melati, serta bonus keluarga dan pendamping",
      ],
      [
        "Foto & video",
        "Satu fotografer dan satu videografer dari makeup akad hingga maksimal pukul 20.00, album magnetik 100 foto, video highlight 3–5 menit, file lewat flashdisk dan Google Drive",
      ],
      [
        "Tenda & furnitur",
        "Tiga tenda hias VIP 4 × 6 m (total 72 m²), 100 kursi Napolly dengan sarung dan pita, karpet seluas tenda, satu meja suvenir, satu meja buku tamu, tiga meja prasmanan 120 × 240 cm, dan meja bundar sesuai rincian penawaran",
      ],
      [
        "Perlengkapan prasmanan",
        "100 piring dan sendok, 50 mangkuk bakso, 50 mangkuk es, satu bowl es dan centong, satu dispenser jus atau sirup, dua pundi uang",
      ],
      [
        "Dekorasi",
        "Dekorasi 4 meter, bunga segar sesuai permintaan, hand bouquet, panggung pelaminan, welcome sign",
      ],
      [
        "Bonus",
        "Hiasan meja prasmanan, dua buku tamu, satu standing foto, 20 balon helium pilihan warna, pergola standar dengan bunga artifisial",
      ],
    ],
    catatan:
      "Menu dan jumlah porsi catering dapat dimasukkan ke penawaran sesuai kebutuhan acara.",
  },
];

export const paketBusana: ClothingRentalPackage[] = [
  {
    nama: "Sewa Akad",
    harga: 3000000,
    verif: false,
    published: true,
    rincian:
      "Kebaya akad simple tanpa ekor, kemben sesuai ukuran, jarik, jas atau beskap atau basofi untuk pengantin pria, dua kebaya ibu, dan dua set busana bapak",
    publicDetails: [
      "Sewa kebaya akad simple tanpa ekor",
      "Sewa kemben sesuai ukuran",
      "Sewa jarik sesuai kebaya",
      "Sewa jas, beskap, atau basofi untuk pengantin pria",
      "Sewa dua kebaya mama sesuai pilihan untuk acara akad",
      "Sewa dua jas, basofi, atau beskap untuk papa",
    ],
  },
  {
    nama: "Sewa Resepsi",
    harga: 5500000,
    verif: false,
    published: true,
    rincian:
      "Kebaya glamour, kemben VIP, jarik, busana pria, dua kebaya glamour ibu, dua set busana bapak, dua kebaya kembar mayang, dan dua set busana kembar bagus",
    publicDetails: [
      "Sewa kebaya resepsi glamour",
      "Sewa kemben VIP",
      "Sewa jarik sesuai kebaya",
      "Sewa jas, beskap, atau basofi untuk pengantin pria",
      "Sewa dua kebaya mama glamour untuk acara resepsi",
      "Sewa dua jas, basofi, atau beskap untuk papa",
      "Sewa dua kebaya kembar mayang lengkap",
      "Sewa dua jas, basofi, atau beskap untuk kembar bagus",
    ],
  },
  {
    nama: "Sewa Baru Akad",
    harga: 4000000,
    verif: false,
    published: true,
    rincian:
      "Kebaya akad simple sesuai desain dan ukuran, panjang maksimal selutut dengan opsi ekor. Termasuk kemben, jarik, dan sewa baru jas, beskap, atau basofi lengkap",
    publicDetails: [
      "Sewa baru kebaya akad simple",
      "Bisa request tambahan ekor; panjang baju maksimal selutut",
      "Desain dan ukuran sesuai keinginan penyewa",
      "Kemben sesuai ukuran penyewa baru",
      "Jarik",
      "Sewa baru jas, beskap, atau basofi lengkap",
    ],
  },
  {
    nama: "Sewa Baru Resepsi",
    harga: 6000000,
    verif: false,
    published: true,
    rincian:
      "Kebaya resepsi glamour sesuai desain dan ukuran, opsi ekor, kemben, jarik, dan sewa baru busana pria lengkap",
    publicDetails: [
      "Sewa baru kebaya resepsi glamour",
      "Bisa request tambahan ekor",
      "Desain dan ukuran sesuai keinginan penyewa",
      "Kemben sesuai ukuran penyewa baru",
      "Jarik",
      "Sewa baru jas, beskap, atau basofi lengkap",
    ],
  },
  {
    nama: "Sewa Baru Lengkap Akad",
    harga: 10000000,
    verif: false,
    published: true,
    rincian:
      "Kebaya akad simple maksimal selutut sesuai desain dan ukuran, kemben, jarik, busana pengantin pria, dua kebaya ibu sesuai permintaan, dan dua busana bapak baru",
    publicDetails: [
      "Sewa baru kebaya akad simple, panjang maksimal selutut",
      "Desain dan ukuran sesuai keinginan penyewa",
      "Kemben sesuai ukuran penyewa baru",
      "Jarik",
      "Sewa baru jas, beskap, atau basofi lengkap",
      "Dua kebaya mama akad sesuai keinginan",
      "Ukuran menyesuaikan",
      "Dua sewa baru papa untuk jas, beskap, atau basofi lengkap",
    ],
  },
  {
    nama: "Sewa Baru Lengkap Resepsi",
    harga: 16000000,
    verif: false,
    published: true,
    rincian:
      "Kebaya glamour sesuai desain dan ukuran, opsi ekor, kemben, jarik, busana pengantin pria, dua kebaya ibu (jenisnya dikonfirmasi admin), dan dua busana bapak baru",
    publicDetails: [
      "Sewa baru kebaya resepsi glamour; bisa request tambahan ekor",
      "Desain dan ukuran sesuai keinginan penyewa",
      "Kemben sesuai ukuran penyewa baru",
      "Jarik",
      "Sewa baru jas, beskap, atau basofi lengkap",
      "Dua kebaya mama akad sesuai keinginan",
      "Ukuran menyesuaikan",
      "Dua sewa baru papa untuk jas, beskap, atau basofi lengkap",
    ],
  },
  {
    nama: "Sewa Baju Baru Pengantin",
    harga: 7000000,
    mulai: true,
    verif: false,
    published: true,
    rincian: "Satu pasang busana pengantin",
    publicDetails: ["Sepasang busana pengantin"],
  },
  {
    nama: "Sewa Baju Baru Pengantin & Keluarga",
    harga: 15000000,
    mulai: true,
    verif: false,
    published: true,
    rincian:
      "Satu pasang busana pengantin, busana dua pasang orang tua, dan enam penerima tamu",
    publicDetails: [
      "Sepasang busana pengantin",
      "Busana untuk dua pasang orang tua",
      "Busana untuk enam penerima tamu",
    ],
  },
];

export const woServices = [
  {
    nama: "Koordinasi Hari H",
    description:
      "Rundown, technical meeting, koordinasi vendor, pengarahan keluarga, dan pengawasan jalannya acara.",
  },
  {
    nama: "Perencanaan Wedding Lengkap",
    description:
      "Konsep, anggaran, timeline persiapan, rekomendasi vendor, penyusunan penawaran, dan koordinasi hari H.",
  },
];
