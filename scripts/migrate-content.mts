import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";
import { catalog, catalogPhotoFallbacks } from "../src/data/catalog";
import { catalogAdditions } from "../src/data/catalog-additions";
import { editorialImages, looks, works } from "../src/data/gallery";
import { bundling, paketBusana, wedding } from "../src/data/packages";
import {
  jahit,
  payet,
  sewaItem,
} from "../src/data/pricing";
import {
  homepagePriceExamples,
  homepageServiceCards,
  makeupCatalog,
  publicWeddingPackage,
  publicWisudaPackage,
} from "../src/data/public-listings";
import { site } from "../src/data/site";
import {
  pengantin,
  serviceHighlights,
  wisuda,
} from "../src/data/services";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bucketName = "dinar-media";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
  throw new Error(
    "Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, and server-only SUPABASE_SERVICE_ROLE_KEY before seeding.",
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function assertNoError<T>(result: { data: T; error: { message: string } | null }, label: string) {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return result.data;
}

function imageFilename(imagePath: string | undefined) {
  if (!imagePath) return "";
  return path.posix.basename(imagePath.replaceAll("\\", "/"));
}

function collectEditorialAltText(value: unknown, target = new Map<string, string>()) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectEditorialAltText(item, target));
  } else if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.src === "string" && typeof record.alt === "string") {
      target.set(imageFilename(record.src), record.alt);
    }
    Object.values(record).forEach((item) => collectEditorialAltText(item, target));
  }
  return target;
}

const publicPageSeeds = [
  {
    path: "/",
    title: "Makeup Pengantin Malang, Kebaya & Wedding | Dinar Weddover",
    subtitle: site.description,
    seoTitle: "Makeup Pengantin Malang, Kebaya & Wedding | Dinar Weddover",
    seoDescription: site.description,
  },
  {
    path: "/tentang-dinar/",
    title: "Tentang Dinar – Perias & Perancang Kebaya di Malang",
    subtitle:
      "Dinar Weddover berangkat dari tata rias dan perancangan busana. Selama lebih dari 10 tahun mendampingi kebutuhan pernikahan, kami belajar bahwa setiap pasangan punya cara sendiri untuk merayakan hari pentingnya. Kami membantu menerjemahkan pilihan itu ke dalam rias, busana, dan detail acara.",
    seoTitle: "Tentang Dinar – Perias & Perancang Kebaya di Malang",
    seoDescription:
      "Kenali Dinar Weddover, studio rias dan busana di Malang yang menyatukan makeup pengantin, kebaya, jahit custom, dan kebutuhan wedding dalam satu atelier.",
  },
  {
    path: "/layanan/makeup/",
    title: "Makeup Pengantin & Wisuda Malang – Dinar Weddover",
    subtitle:
      "Paket makeup pengantin paes dan non-paes, makeup wisuda, serta makeup acara di Malang. Cek harga dan jadwal Dinar Weddover lewat WhatsApp.",
    seoTitle: "Makeup Pengantin & Wisuda Malang – Dinar Weddover",
    seoDescription:
      "Paket makeup pengantin paes dan non-paes, makeup wisuda, serta makeup acara di Malang. Cek harga dan jadwal Dinar Weddover lewat WhatsApp.",
  },
  {
    path: "/layanan/kebaya-busana/",
    title: "Kebaya & Busana – Sewa, Beli, Jahit | Dinar Weddover",
    subtitle:
      "Sewa kebaya Malang, sewa baru, beli ready-to-wear, dan jahit kebaya custom di Dinar Weddover. Lihat paket busana dan konsultasikan kebutuhanmu.",
    seoTitle: "Kebaya & Busana – Sewa, Beli, Jahit | Dinar Weddover",
    seoDescription:
      "Sewa kebaya Malang, sewa baru, beli ready-to-wear, dan jahit kebaya custom di Dinar Weddover. Lihat paket busana dan konsultasikan kebutuhanmu.",
  },
  {
    path: "/katalog/",
    title: "Katalog Busana & Makeup Pengantin Malang",
    subtitle:
      "Jelajahi katalog busana pengantin, ready-to-wear, dan makeup Dinar Weddover dengan harga serta rating yang tercantum. Cek ketersediaan melalui WhatsApp.",
    seoTitle: "Katalog Busana & Makeup Pengantin Malang",
    seoDescription:
      "Jelajahi katalog busana pengantin, ready-to-wear, dan makeup Dinar Weddover dengan harga serta rating yang tercantum. Cek ketersediaan melalui WhatsApp.",
  },
  {
    path: "/paket-wedding/",
    title: "Paket Wedding Malang – Dinar Weddover",
    subtitle:
      "Bandingkan paket makeup dan busana pengantin, dokumentasi, tenda, serta dekorasi dari Dinar Weddover Malang.",
    seoTitle: "Paket Wedding Malang – Dinar Weddover",
    seoDescription:
      "Bandingkan paket makeup dan busana pengantin, dokumentasi, tenda, serta dekorasi dari Dinar Weddover Malang.",
  },
  {
    path: "/price-list/",
    title: "Price List Makeup, Kebaya & Busana Malang",
    subtitle:
      "Daftar harga makeup wisuda dan pengantin, jahit kebaya, payet, busana, dan paket wedding Dinar Weddover. Harga akhir serta ketersediaan dikonfirmasi admin.",
    seoTitle: "Price List Makeup, Kebaya & Busana Malang",
    seoDescription:
      "Daftar harga makeup wisuda dan pengantin, jahit kebaya, payet, busana, dan paket wedding Dinar Weddover. Harga akhir serta ketersediaan dikonfirmasi admin.",
  },
  {
    path: "/kontak/",
    title: "Kontak & Konsultasi Dinar Weddover Malang",
    subtitle:
      "Hubungi Dinar Weddover untuk makeup pengantin, kebaya, busana, jahit, kelas, dan paket wedding di Malang.",
    seoTitle: "Kontak & Konsultasi Dinar Weddover Malang",
    seoDescription:
      "Hubungi Dinar Weddover untuk makeup pengantin, kebaya, busana, jahit, kelas, dan paket wedding di Malang.",
  },
];

const homepageContent = {
  sections: [
    {
      key: "hero",
      type: "hero",
      eyebrow: "Makeup · Kebaya · Wedding Atelier, Malang",
      title: "Dari rias dan kebaya hingga hari pernikahanmu",
      description:
        "Dinar Weddover membantu kamu menyiapkan penampilan untuk wisuda, acara keluarga, dan pernikahan. Pilih layanan makeup, temukan kebaya dari koleksi kami, atau rancang busana sesuai ukuranmu bersama Dinar. Untuk akad dan resepsi, kamu juga bisa berkonsultasi tentang dokumentasi, dekorasi, serta kebutuhan acara bersama vendor kolaborasi.",
      image: "dinar-hero.png",
      primaryCta: { label: "Lihat Price List", href: "/price-list/" },
      secondaryCta: { label: "Konsultasi Wedding", href: "/kontak/" },
      display_order: 0,
    },
    {
      key: "services",
      type: "cards",
      title: "Apa yang sedang kamu siapkan?",
      description:
        "Pilih layanan yang paling dekat dengan kebutuhanmu.",
      items: homepageServiceCards,
      display_order: 1,
    },
    {
      key: "price-examples",
      type: "prices",
      title: "Harga pilihan",
      description:
        "Harga yang tercantum menjadi acuan awal. Jadwal dan ketersediaan dikonfirmasi admin.",
      items: homepagePriceExamples,
      display_order: 2,
    },
    {
      key: "about",
      type: "about",
      title: "Kenali Dinar lebih dekat",
      description:
        "Dinar Weddover berangkat dari tata rias dan perancangan busana. Selama lebih dari 10 tahun mendampingi kebutuhan pernikahan, kami belajar bahwa setiap pasangan punya cara sendiri untuk merayakan hari pentingnya. Kami membantu menerjemahkan pilihan itu ke dalam rias, busana, dan detail acara.",
      body:
        "Dalam merancang kebaya, kami memperhatikan bentuk, bahan, ukuran, serta kenyamanan saat dikenakan. Untuk makeup pengantin, kami menyesuaikan tampilan dengan karakter, busana, dan pakem adat yang dipilih. Pengalaman akademik founder dalam bidang fashion juga menjadi dasar layanan konsultasi busana dan kelas privat.",
      images: [
        editorialImages.aboutMain,
        editorialImages.aboutDetail,
      ],
      points: [
        "Mengikuti perkembangan gaya — Kami mendiskusikan referensi makeup dan fashion yang sesuai dengan acara dan preferensimu.",
        "Memperhatikan karakter dan pakem — Detail rias dan busana disesuaikan dengan tradisi atau gaya yang kamu pilih.",
        "Membantu kebutuhan acara melalui satu jalur konsultasi — Mulai dari fitting kebaya dan penentuan look hingga rekomendasi vendor.",
      ],
      display_order: 3,
    },
    {
      key: "gallery",
      type: "gallery",
      title: "Karya yang pernah singgah di atelier.",
      description:
        "Potongan momen dari riasan dan busana yang kami kerjakan. Lihat koleksi lengkap untuk menemukan titik awal look-mu.",
      items: works.filter((work) => work.tayang !== false).slice(0, 4),
      display_order: 4,
    },
    {
      key: "packages",
      type: "packages",
      title: "Paket wedding yang bisa dimulai dari satu percakapan.",
      description:
        "Rias, busana, dan rangkaian acara yang disusun bersama. Harga dan cakupan akhir selalu dikonfirmasi sebelum kamu memutuskan.",
      items: wedding,
      display_order: 5,
    },
    {
      key: "testimonials",
      type: "testimonials",
      title: "Cerita setelah riasan selesai.",
      items: site.testimonials,
      display_order: 6,
    },
    {
      key: "final-cta",
      type: "cta",
      title: "Ceritakan acaramu, kami bantu merangkainya.",
      description:
        "Bagikan tanggal, lokasi, dan inspirasi look-mu. Admin Dinar akan membantu mengecek jadwal, kecocokan paket, dan langkah berikutnya.",
      image: editorialImages.cta,
      button: { label: "Konsultasi Wedding", href: "/kontak/" },
      display_order: 7,
    },
  ],
};

const pageContent = (pathName: string) => {
  if (pathName === "/") return homepageContent;
  if (pathName === "/tentang-dinar/") {
    return {
      sections: [],
      about: {
        heroTitle: "Kenali Dinar lebih dekat",
        story: "Dalam merancang kebaya, kami memperhatikan bentuk, bahan, ukuran, serta kenyamanan saat dikenakan. Untuk makeup pengantin, kami menyesuaikan tampilan dengan karakter, busana, dan pakem adat yang dipilih. Pengalaman akademik founder dalam bidang fashion juga menjadi dasar layanan konsultasi busana dan kelas privat.",
        values: [
          "Mengikuti perkembangan gaya — Kami mendiskusikan referensi makeup dan fashion yang sesuai dengan acara dan preferensimu.",
          "Memperhatikan karakter dan pakem — Detail rias dan busana disesuaikan dengan tradisi atau gaya yang kamu pilih.",
          "Membantu kebutuhan acara melalui satu jalur konsultasi — Mulai dari fitting kebaya dan penentuan look hingga rekomendasi vendor.",
        ],
      },
    };
  }
  return { sections: [] };
};

const pages = publicPageSeeds.map((page) => {
  const content = pageContent(page.path);
  return {
    path: page.path,
    title: page.title,
    subtitle: page.subtitle,
    status: "published",
    content,
    published_title: page.title,
    published_subtitle: page.subtitle,
    published_content: content,
    published_at: new Date().toISOString(),
  };
});

const mediaDirectory = path.join(projectRoot, "public", "images");
const imageFiles = (await readdir(mediaDirectory, { withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => entry.name)
  .sort((left, right) => left.localeCompare(right));
const altTextByFile = collectEditorialAltText(editorialImages);
for (const work of works) altTextByFile.set(work.foto, work.judul);
for (const look of looks) {
  for (const file of look.foto) altTextByFile.set(file, look.nama);
}

const { data: existingMediaData, error: existingMediaError } = await supabase
  .from("media")
  .select("id, storage_path");
if (existingMediaError) {
  throw new Error(`Could not read existing media metadata: ${existingMediaError.message}`);
}

const existingMediaPaths = new Set(
  existingMediaData.map((item) => item.storage_path),
);
const mediaToInsert = [];

for (const filename of imageFiles) {
  const extension = path.extname(filename).toLowerCase();
  const mimeType = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
  }[extension];
  if (!mimeType) {
    throw new Error(
      `Unsupported existing image format "${extension}" for ${filename}; add a safe converter before migrating it.`,
    );
  }

  const storagePath = `site-images/${filename}`;
  const localPath = path.join(mediaDirectory, filename);
  const file = await readFile(localPath);
  const metadata = await sharp(file).metadata();

  if (!existingMediaPaths.has(storagePath)) {
    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(storagePath, file, {
        contentType: mimeType,
        upsert: true,
        cacheControl: "31536000",
      });
    if (uploadError) {
      throw new Error(`Could not upload ${filename}: ${uploadError.message}`);
    }
  }

  mediaToInsert.push({
    bucket_id: bucketName,
    storage_path: storagePath,
    filename,
    mime_type: mimeType,
    file_size: file.byteLength,
    width: metadata.width ?? null,
    height: metadata.height ?? null,
    alt_text: altTextByFile.get(filename) ?? "",
    is_public: true,
  });
}

if (mediaToInsert.length > 0) {
  assertNoError(
    await supabase
      .from("media")
      .upsert(mediaToInsert, {
        onConflict: "storage_path",
        ignoreDuplicates: true,
      }),
    "Could not save media metadata",
  );
}

const mediaPaths = imageFiles.map((filename) => `site-images/${filename}`);
const mediaRows = assertNoError(
  await supabase.from("media").select("id, storage_path").in("storage_path", mediaPaths),
  "Could not load migrated media metadata",
);
if (!mediaRows) {
  throw new Error("Supabase returned no media metadata after successful migration.");
}
const mediaByFilename = new Map(
  mediaRows.map((row) => [path.posix.basename(row.storage_path), row]),
);
const publicUrlFor = (filename: string) => {
  if (!filename) return "";
  const media = mediaByFilename.get(filename);
  if (!media) throw new Error(`No media record was created for ${filename}.`);
  return supabase.storage.from(bucketName).getPublicUrl(media.storage_path).data.publicUrl;
};
const mediaIdFor = (filename: string) =>
  filename ? mediaByFilename.get(filename)?.id ?? null : null;

assertNoError(
  await supabase.from("pages").upsert(pages, {
    onConflict: "path",
    ignoreDuplicates: true,
  }),
  "Could not seed public pages",
);

assertNoError(
  await supabase.from("seo_metadata").upsert(
    publicPageSeeds.map((page) => ({
      path: page.path,
      title: page.seoTitle,
      description: page.seoDescription,
      canonical_url: new URL(page.path, site.url).toString(),
      open_graph_title: page.seoTitle,
      open_graph_description: page.seoDescription,
      open_graph_image_path: "/og/dinar-weddover.jpg",
      allow_indexing: true,
    })),
    { onConflict: "path", ignoreDuplicates: true },
  ),
  "Could not seed SEO metadata",
);

const allCatalogItems = [...catalog, ...catalogAdditions, ...makeupCatalog];
const catalogRows = allCatalogItems.map((item, index) => {
  const filename = imageFilename(
    item.foto || catalogPhotoFallbacks[item.kode] || "",
  );
  return {
    code: item.kode,
    name: item.nama,
    category_slug: item.kategori,
    transaction_type: item.transaksi,
    price: item.harga ?? null,
    price_verified: item.verif === true,
    price_published: item.published === true,
    tayang: item.tayang !== false,
    starting_price: item.mulai === true,
    rating: item.rating ?? null,
    description: item.kelengkapan ?? "",
    details: {
      foto_source: item.foto,
      kelengkapan: item.kelengkapan ?? "",
      ukuran: item.ukuran ?? "",
    },
    image_id: mediaIdFor(filename),
    image_path: publicUrlFor(filename),
    display_order: index,
  };
});
assertNoError(
  await supabase.from("catalog_items").upsert(catalogRows, {
    onConflict: "code",
    ignoreDuplicates: true,
  }),
  "Could not seed catalog items",
);

const serviceRows = serviceHighlights.map((service, index) => {
  const generatedSlug = service.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const slug = service.title === "Make Up"
    ? "makeup-pengantin"
    : service.title === "Vendor Kolaborasi"
      ? "kolaborasi-vendor"
      : generatedSlug;
  return {
    slug,
    name: service.title,
    description: service.description,
    cta_label: service.cta,
    cta_href: service.href,
    is_published: true,
    display_order: index,
  };
});
assertNoError(
  await supabase.from("services").upsert(serviceRows, {
    onConflict: "slug",
    ignoreDuplicates: true,
  }),
  "Could not seed services",
);

const packageSources = [
  ...wedding.map((item) => ({
    type: "wedding",
    slug: `wedding-${item.id}`,
    name: item.nama,
    description: item.rangkaian,
    price: item.harga,
    verified: item.verif,
    published: item.published ?? true,
    starting: item.mulai,
    items: item.fasilitas.map((label) => ({ label, description: "" })),
  })),
  ...bundling.map((item) => ({
    type: "bundling",
    slug: `bundling-${item.id}`,
    name: item.nama,
    description: item.rangkaian,
    price: item.harga,
    verified: item.verif,
    published: item.published ?? true,
    starting: item.mulai,
    items: item.rincian.map(([label, description]) => ({ label, description })),
  })),
  ...paketBusana.map((item, index) => ({
    type: "clothing",
    slug: `busana-${index + 1}`,
    name: item.nama,
    description: item.rincian,
    price: item.harga,
    verified: item.verif,
    published: item.published ?? true,
    starting: item.mulai,
    items: (item.publicDetails ?? [item.rincian]).map((label) => ({
      label,
      description: "",
    })),
  })),
  ...wisuda.map((item) => ({
    type: "makeup",
    slug: `makeup-wisuda-${item.id}`,
    name: item.nama,
    description: item.fasilitas,
    price: item.harga,
    verified: item.verif,
    published: true,
    starting: false,
    items: [{ label: item.fasilitas, description: "" }],
  })),
  ...pengantin.map((item) => ({
    type: "makeup",
    slug: `makeup-pengantin-${item.id}`,
    name: item.nama,
    description: item.fasilitas,
    price: item.harga,
    verified: item.verif,
    published: true,
    starting: false,
    items: [{ label: item.fasilitas, description: "" }],
  })),
  {
    type: "wedding",
    slug: `wedding-${publicWeddingPackage.id}`,
    name: publicWeddingPackage.nama,
    description: publicWeddingPackage.rangkaian,
    price: publicWeddingPackage.harga,
    verified: publicWeddingPackage.verif,
    published: publicWeddingPackage.published,
    starting: publicWeddingPackage.mulai,
    items: publicWeddingPackage.fasilitas.map((label) => ({
      label,
      description: "",
    })),
  },
  {
    type: "makeup",
    slug: `makeup-${publicWisudaPackage.id}`,
    name: publicWisudaPackage.nama,
    description: publicWisudaPackage.fasilitas,
    price: publicWisudaPackage.harga,
    verified: publicWisudaPackage.verif,
    published: publicWisudaPackage.published,
    starting: publicWisudaPackage.mulai,
    items: [{ label: publicWisudaPackage.fasilitas, description: "" }],
  },
];

assertNoError(
  await supabase.from("wedding_packages").upsert(
    packageSources.map((item, index) => ({
      slug: item.slug,
      package_type: item.type,
      name: item.name,
      description: item.description,
      price: item.price ?? null,
      price_verified: item.verified === true,
      price_published: item.published === true,
      starting_price: item.starting === true,
      is_published: true,
      show_on_homepage: item.type === "wedding" && index < 3,
      display_order: index,
      published_at: new Date().toISOString(),
    })),
    { onConflict: "slug", ignoreDuplicates: true },
  ),
  "Could not seed packages",
);

const { data: savedPackages, error: savedPackagesError } = await supabase
  .from("wedding_packages")
  .select("id, slug");
if (savedPackagesError) {
  throw new Error(`Could not reload packages: ${savedPackagesError.message}`);
}
const packageIdBySlug = new Map(
  savedPackages.map((item) => [item.slug, item.id]),
);
const packageItemRows = packageSources.flatMap((item) => {
  const packageId = packageIdBySlug.get(item.slug);
  if (!packageId) throw new Error(`Package ${item.slug} was not saved.`);
  return item.items.map((packageItem, displayOrder) => ({
    package_id: packageId,
    label: packageItem.label,
    description: packageItem.description,
    is_optional: false,
    display_order: displayOrder,
  }));
});
assertNoError(
  await supabase.from("package_items").upsert(packageItemRows, {
    onConflict: "package_id,label,is_optional",
    ignoreDuplicates: true,
  }),
  "Could not seed package details",
);

const pricingRows = [
  ...jahit.map((item, index) => ({
    category: "jahit",
    name: item.nama,
    price: item.harga,
    price_verified: item.verif === true,
    price_published: false,
    starting_price: item.mulai === true,
    details: {},
    display_order: index,
  })),
  ...payet.map((item, index) => {
    const numericPrice =
      typeof item.minimalis === "number"
        ? item.minimalis
        : typeof item.full === "number"
          ? item.full
          : null;
    return {
      category: "payet",
      name: item.nama,
      price: numericPrice,
      price_verified: false,
      price_published: numericPrice !== null,
      starting_price: numericPrice !== null,
      details: { minimalis: item.minimalis, full: item.full },
      display_order: index,
    };
  }),
  ...sewaItem.map((item, index) => ({
    category: "sewa",
    name: item.nama,
    price: item.harga ?? null,
    price_verified: item.verif === true,
    price_published: item.published === true,
    starting_price: item.mulai === true,
    details: {},
    display_order: index,
  })),
];
assertNoError(
  await supabase.from("pricing_items").upsert(pricingRows, {
    onConflict: "category,name",
    ignoreDuplicates: true,
  }),
  "Could not seed pricing items",
);

const siteSettings = [
  { setting_key: "site", value: site },
  { setting_key: "homepage_price_examples", value: homepagePriceExamples },
  { setting_key: "editorial_images", value: editorialImages },
];
assertNoError(
  await supabase.from("site_settings").upsert(siteSettings, {
    onConflict: "setting_key",
    ignoreDuplicates: true,
  }),
  "Could not seed site settings",
);

console.log(
  `Seed complete: ${pages.length} pages, ${catalogRows.length} catalog records, ${serviceRows.length} services, ${packageSources.length} packages, ${pricingRows.length} pricing records, ${mediaToInsert.length} media metadata records.`,
);
