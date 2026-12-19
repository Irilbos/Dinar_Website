import type { ContactInfo, NavItem, Testimonial } from "@/types/content";

export const site = {
  name: "Dinar Weddover",
  tagline: "Wedding, Makeup & Kebaya Atelier",
  description:
    "Makeup pengantin Malang, sewa kebaya, jahit kebaya, dan paket wedding Malang di Dinar Weddover. Cek harga dan konsultasi lewat WhatsApp.",
  url: "https://dinarweddover.com",
  youtube: "https://www.youtube.com/channel/UCBylfhhGHOLKQ52vTLxT0xg",
  locale: "id_ID",
  city: "Malang",
  region: "Jawa Timur",
  country: "Indonesia",
  countryCode: "ID",
  street: "Jl. Bantaran 1 No. 25",
  addressLine: "Rumah Merah OXYZ, Jl. Bantaran 1 No. 25, Malang, Jawa Timur",
  copyright: "© Dinar Weddover · Website by UTERO INDONESIA",
  contact: {
    wa: "6285933133126",
    waTampil: "0859-3313-3126",
    email: "kebayadinar26@gmail.com",
    alamat: "Rumah Merah OXYZ, Jl. Bantaran 1 No. 25, Malang, Jawa Timur",
    ig: [
      {
        label: "@dinar_weddover",
        url: "https://www.instagram.com/dinar_weddover/",
      },
      {
        label: "@dinarkebayaku",
        url: "https://www.instagram.com/dinarkebayaku/",
      },
    ],
  } satisfies ContactInfo,
  nav: [
    { label: "Beranda", href: "/" },
    { label: "Tentang Dinar", href: "/tentang-dinar" },
    {
      label: "Layanan",
      href: "/layanan/makeup",
      children: [
        { label: "Makeup", href: "/layanan/makeup" },
        { label: "Kebaya & Busana", href: "/layanan/kebaya-busana" },
      ],
    },
    { label: "Katalog", href: "/katalog" },
    { label: "Paket Wedding", href: "/paket-wedding" },
    { label: "Price List", href: "/price-list" },
    { label: "Kontak", href: "/kontak" },
  ] satisfies NavItem[],
  footerServices: [
    {
      label: "Makeup wisuda & pengantin Malang",
      href: "/layanan/makeup",
    },
    { label: "Jahit kebaya Malang", href: "/layanan/kebaya-busana" },
    { label: "Sewa kebaya Malang", href: "/katalog" },
    { label: "Paket wedding Malang", href: "/paket-wedding" },
    { label: "Price list", href: "/price-list" },
  ],
  testimonials: [
    {
      quote:
        "yg mau make over... waoww... pasti beda bangett dgn sebelumnya. lebih syantikkk",
      name: "Khurotu Ainin",
    },
    {
      quote:
        "pernah liputan disini, sambutan nya ramah, lalu disain dress nya juga menurut saya mbois mbois..",
      name: "Masgandhy Syuhada",
    },
  ] satisfies Testimonial[],
  whatsappGreeting:
    "Halo Dinar Weddover, saya ingin berkonsultasi mengenai layanan Dinar Weddover.",
};

export type SiteContent = typeof site;
