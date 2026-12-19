export type FormType =
  | "makeup"
  | "pengantin"
  | "busana"
  | "jahit"
  | "wedding"
  | "kelas";

export type PriceFields = {
  harga?: number | null;
  verif?: boolean;
  published?: boolean;
  mulai?: boolean;
  tayang?: boolean;
};

export type MakeupPackage = PriceFields & {
  id: string;
  nama: string;
  fasilitas: string;
};

export type WeddingPackage = PriceFields & {
  id: string;
  nama: string;
  rangkaian: string;
  fasilitas: string[];
};

export type BundlingPackage = PriceFields & {
  id: string;
  nama: string;
  rangkaian: string;
  rincian: [string, string][];
  catatan?: string;
};

export type ClothingRentalPackage = PriceFields & {
  nama: string;
  rincian: string;
  publicDetails?: string[];
};

export type SewingPrice = PriceFields & {
  nama: string;
  harga: number | null;
};

export type PayetValue = number | "tanya" | null;

export type PayetItem = {
  nama: string;
  minimalis: PayetValue;
  full: PayetValue;
};

export type RentalItem = PriceFields & {
  nama: string;
};

export type CatalogCategory =
  | "pengantin"
  | "wisuda"
  | "bridesmaids"
  | "among"
  | "rtw"
  | "pria"
  | "makeup";

export type CatalogTransaction =
  | "sewa"
  | "sewabaru"
  | "beli"
  | "custom"
  | "order";

export type CatalogItem = PriceFields & {
  kode: string;
  nama: string;
  kategori: CatalogCategory;
  transaksi: CatalogTransaction;
  foto: string;
  rating?: number;
  kelengkapan?: string;
  ukuran?: string;
};

export type Look = {
  nama: string;
  foto: string[];
};

export type Work = {
  judul: string;
  foto: string;
  tayang?: boolean;
};

export type ClothingTerm = {
  nama: string;
  arti: string;
  penjelasan: string;
  dinar: string;
  tombol: string;
  link?: string;
  form?: FormType;
  kode?: string;
  jenis?: string;
};

export type Testimonial = {
  quote: string;
  name: string;
};

export type ContactInfo = {
  wa: string;
  waTampil: string;
  email: string;
  alamat: string;
  ig: { label: string; url: string }[];
};

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export type EditorialImage = {
  src: string;
  alt: string;
};

export type Highlight = {
  label: string;
  price: PriceFields;
  href: string;
  detail?: string;
  source?: string;
  ask?: string;
};
