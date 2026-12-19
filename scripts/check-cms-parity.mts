import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { catalog } from "../src/data/catalog.ts";
import { catalogAdditions } from "../src/data/catalog-additions.ts";
import { homepagePriceExamples, homepageServiceCards, makeupCatalog, publicWisudaPackage, publicWeddingPackage } from "../src/data/public-listings.ts";
import { bundling, paketBusana, wedding } from "../src/data/packages.ts";
import { jahit, payet, sewaItem } from "../src/data/pricing.ts";
import { pengantin, serviceHighlights, wisuda } from "../src/data/services.ts";
import { site } from "../src/data/site.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!supabaseUrl || !serviceRoleKey || !publishableKey) throw new Error("Supabase URL and keys are required locally.");
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const publicSupabase = createClient(supabaseUrl, publishableKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

type Check = { name: string; status: "PASS" | "FAIL"; expected: unknown; actual: unknown };
const checks: Check[] = [];
function check(name: string, expected: unknown, actual: unknown, passed: boolean) {
  checks.push({ name, status: passed ? "PASS" : "FAIL", expected, actual });
}

async function rows(table: string) {
  const { data, error } = await supabase.from(table).select("*");
  if (error) throw new Error(`Could not read ${table}: ${error.message}`);
  return data;
}

async function storagePaths(bucket: string, prefix = ""): Promise<string[]> {
  const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 1000 });
  if (error) throw new Error(`Could not list ${bucket}/${prefix}: ${error.message}`);
  const paths: string[] = [];
  for (const entry of data) {
    const pathName = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (!entry.id && !entry.metadata) paths.push(...await storagePaths(bucket, pathName));
    else paths.push(pathName);
  }
  return paths;
}

const [pages, media, catalogRows, services, packageRows, packageItemRows, pricingRows, siteSettings, mediaObjectPaths, originalObjectPaths, publicPackages, publicPricing] = await Promise.all([
  rows("pages"), rows("media"), rows("catalog_items"), rows("services"), rows("wedding_packages"), rows("package_items"), rows("pricing_items"), rows("site_settings"),
  storagePaths("dinar-media"),
  storagePaths("dinar-originals"),
  publicSupabase.from("published_cms_packages").select("id").then((result) => {
    if (result.error) throw new Error(`Public package view is unavailable: ${result.error.message}`);
    return result.data;
  }),
  publicSupabase.from("published_cms_pricing").select("id").then((result) => {
    if (result.error) throw new Error(`Public pricing view is unavailable: ${result.error.message}`);
    return result.data;
  }),
]);

const expectedCatalog = [...catalog, ...catalogAdditions, ...makeupCatalog];
const catalogByCode = new Map(catalogRows.map((item) => [item.code, item]));
check("catalog item count", expectedCatalog.length, catalogRows.length, catalogRows.length === expectedCatalog.length);
const catalogMismatches = expectedCatalog.flatMap((source) => {
  const actual = catalogByCode.get(source.kode);
  if (!actual) return [`missing ${source.kode}`];
  const fields: [string, unknown, unknown][] = [
    ["name", source.nama, actual.name],
    ["category", source.kategori, actual.category_slug],
    ["transaction", source.transaksi, actual.transaction_type],
    ["price", source.harga, actual.price],
    ["visible", source.tayang !== false, actual.tayang],
    ["description", source.kelengkapan ?? "", actual.description ?? ""],
    ["rating", source.rating ?? null, actual.rating ?? null],
    ["verified", source.verif === true, actual.price_verified],
    ["price published", source.published === true, actual.price_published],
  ];
  const mismatches = fields.filter(([, expected, actualValue]) => expected !== actualValue).map(([field, expected, actualValue]) => `${source.kode} ${field}: expected ${String(expected)}, got ${String(actualValue)}`);
  const sourcePhoto = source.foto?.split("/").at(-1);
  const actualPhoto = String(actual.image_path ?? "").split("/").at(-1);
  if (sourcePhoto && sourcePhoto !== actualPhoto) mismatches.push(`${source.kode} image path`);
  return mismatches;
});
check("catalog source fields", 0, catalogMismatches, catalogMismatches.length === 0);

const packageSources = [
  ...wedding.map((item) => ({ type: "wedding", slug: `wedding-${item.id}`, name: item.nama, price: item.harga, description: item.rangkaian, items: item.fasilitas.map((label) => ({ label, description: "" })) })),
  ...bundling.map((item) => ({ type: "bundling", slug: `bundling-${item.id}`, name: item.nama, price: item.harga, description: item.rangkaian, items: item.rincian.map(([label, description]) => ({ label, description })) })),
  ...paketBusana.map((item, index) => ({ type: "clothing", slug: `busana-${index + 1}`, name: item.nama, price: item.harga, description: item.rincian, items: (item.publicDetails ?? [item.rincian]).map((label) => ({ label, description: "" })) })),
  ...wisuda.map((item) => ({ type: "makeup", slug: `makeup-wisuda-${item.id}`, name: item.nama, price: item.harga, description: item.fasilitas, items: [{ label: item.fasilitas, description: "" }] })),
  ...pengantin.map((item) => ({ type: "makeup", slug: `makeup-pengantin-${item.id}`, name: item.nama, price: item.harga, description: item.fasilitas, items: [{ label: item.fasilitas, description: "" }] })),
  { type: "wedding", slug: `wedding-${publicWeddingPackage.id}`, name: publicWeddingPackage.nama, price: publicWeddingPackage.harga, description: publicWeddingPackage.rangkaian, items: publicWeddingPackage.fasilitas.map((label) => ({ label, description: "" })) },
  { type: "makeup", slug: `makeup-${publicWisudaPackage.id}`, name: publicWisudaPackage.nama, price: publicWisudaPackage.harga, description: publicWisudaPackage.fasilitas, items: [{ label: publicWisudaPackage.fasilitas, description: "" }] },
];
const packagesBySlug = new Map(packageRows.map((item) => [item.slug, item]));
const packageFieldsMismatches = packageSources.flatMap((source) => {
  const actual = packagesBySlug.get(source.slug);
  if (!actual) return [`missing ${source.slug}`];
  return [
    ...(actual.package_type !== source.type ? [`${source.slug} type`] : []),
    ...(actual.name !== source.name ? [`${source.slug} name`] : []),
    ...(Number(actual.price ?? 0) !== Number(source.price ?? 0) ? [`${source.slug} price`] : []),
    ...(actual.description !== source.description ? [`${source.slug} description`] : []),
  ];
});
check("package count", packageSources.length, packageRows.length, packageRows.length === packageSources.length);
check("package source fields", 0, packageFieldsMismatches, packageFieldsMismatches.length === 0);
const itemCountMismatches = packageSources.flatMap((source) => {
  const packageRow = packagesBySlug.get(source.slug);
  if (!packageRow) return [];
  const actualItems = packageItemRows.filter((item) => item.package_id === packageRow.id).sort((a, b) => a.display_order - b.display_order).map((item) => ({ label: item.label, description: item.description, optional: item.is_optional }));
  const expectedItems = source.items.map((item) => ({ label: item.label, description: item.description, optional: false }));
  return JSON.stringify(actualItems) === JSON.stringify(expectedItems) ? [] : [`${source.slug}: inclusion labels, details, optional flags, or order differ`];
});
check("package inclusion lists", 0, itemCountMismatches, itemCountMismatches.length === 0);

const canonicalServices = serviceHighlights.map((item) => ({ name: item.title, description: item.description, cta_label: item.cta }));
const publishedServices = services.filter((item) => item.is_published).sort((a, b) => a.display_order - b.display_order);
const serviceMismatches = canonicalServices.flatMap((expected, index) => {
  const actual = publishedServices[index];
  const source = serviceHighlights[index];
  return !actual || actual.name !== expected.name || actual.description !== expected.description || actual.cta_label !== expected.cta_label || actual.cta_href !== source.href
    ? [`service ${index + 1}: ${expected.name}`]
    : [];
});
check("published canonical services", canonicalServices.length, publishedServices.length, publishedServices.length === canonicalServices.length);
check("service source text", 0, serviceMismatches, serviceMismatches.length === 0);

const expectedPricing = [
  ...jahit.map((item) => ({ category: "jahit", name: item.nama, price: item.harga })),
  ...payet.map((item) => ({ category: "payet", name: item.nama, price: typeof item.minimalis === "number" ? item.minimalis : typeof item.full === "number" ? item.full : null })),
  ...sewaItem.map((item) => ({ category: "sewa", name: item.nama, price: item.harga })),
];
const pricingByKey = new Map(pricingRows.map((item) => [`${item.category}|${item.name}`, item]));
const pricingMismatches = expectedPricing.flatMap((expected) => {
  const actual = pricingByKey.get(`${expected.category}|${expected.name}`);
  if (!actual) return [`missing ${expected.category}/${expected.name}`];
  const priceMismatch = Number(actual.price ?? 0) !== Number(expected.price ?? 0);
  const sourcePayet = expected.category === "payet" ? payet.find((item) => item.nama === expected.name) : null;
  const detailsMismatch = Boolean(sourcePayet && (
    actual.details.minimalis !== sourcePayet.minimalis || actual.details.full !== sourcePayet.full
  ));
  return priceMismatch || detailsMismatch ? [`${priceMismatch ? "price" : "details"} ${expected.category}/${expected.name}`] : [];
});
check("pricing item count", expectedPricing.length, pricingRows.length, pricingRows.length === expectedPricing.length);
check("pricing source fields", 0, pricingMismatches, pricingMismatches.length === 0);
check("public package view access", packageSources.length, publicPackages.length, publicPackages.length === packageSources.length);
check("public pricing view access", expectedPricing.length, publicPricing.length, publicPricing.length === expectedPricing.length);

const publishedPages = pages.filter((page) => page.status === "published" && page.published_at);
const homepage = publishedPages.find((page) => page.path === "/");
const homepageSections = homepage && Array.isArray(homepage.published_content?.sections) ? homepage.published_content.sections.length : 0;
check("published route count", 8, publishedPages.length, publishedPages.length === 8);
check("published homepage sections", 8, 8, homepageSections === 8);
const homepageSectionRows = Array.isArray(homepage?.published_content?.sections) ? homepage.published_content.sections : [];
const homepageSection = (key: string) => homepageSectionRows.find((section) => section && typeof section === "object" && "key" in section && section.key === key) as Record<string, unknown> | undefined;
const heroTitle = homepageSection("hero")?.title;
check("homepage hero follows draft", "Dari rias dan kebaya hingga hari pernikahanmu", heroTitle, heroTitle === "Dari rias dan kebaya hingga hari pernikahanmu");
const homeServices = homepageSection("services")?.items;
const homeServiceTitles = Array.isArray(homeServices) ? homeServices.map((item) => item && typeof item === "object" ? (item as Record<string, unknown>).title : null) : [];
const expectedHomeServiceTitles = homepageServiceCards.map((item) => item.title);
check("homepage service cards follow draft", expectedHomeServiceTitles, homeServiceTitles, JSON.stringify(expectedHomeServiceTitles) === JSON.stringify(homeServiceTitles));
const homePrices = homepageSection("price-examples")?.items;
const homePriceLabels = Array.isArray(homePrices) ? homePrices.map((item) => item && typeof item === "object" ? (item as Record<string, unknown>).label : null) : [];
const expectedHomePriceLabels = homepagePriceExamples.map((item) => item.label);
check("homepage price examples follow draft", expectedHomePriceLabels, homePriceLabels, JSON.stringify(expectedHomePriceLabels) === JSON.stringify(homePriceLabels));
const homePriceSources = Array.isArray(homePrices) ? homePrices.map((item) => item && typeof item === "object" ? (item as Record<string, unknown>).source : null) : [];
const expectedHomePriceSources = homepagePriceExamples.map((item) => item.source);
check("homepage price records link to CMS", expectedHomePriceSources, homePriceSources, JSON.stringify(expectedHomePriceSources) === JSON.stringify(homePriceSources));
const actualHomePriceValues = expectedHomePriceSources.map((source) => {
  if (typeof source !== "string") return null;
  if (source.startsWith("package:")) return packageRows.find((item) => item.slug === source.slice("package:".length))?.price ?? null;
  if (source.startsWith("pricing:")) {
    const [, category, ...name] = source.split(":");
    return pricingRows.find((item) => item.category === category && item.name === name.join(":"))?.price ?? null;
  }
  return null;
});
const expectedHomePriceValues = homepagePriceExamples.map((item) => item.price.harga);
check("homepage price amounts follow draft", expectedHomePriceValues, actualHomePriceValues, JSON.stringify(expectedHomePriceValues) === JSON.stringify(actualHomePriceValues));
const aboutPage = publishedPages.find((page) => page.path === "/tentang-dinar/");
const aboutContent = aboutPage?.published_content?.about && typeof aboutPage.published_content.about === "object" ? aboutPage.published_content.about as Record<string, unknown> : {};
check("About page story is published", true, typeof aboutContent.story === "string" && aboutContent.story.length > 100, typeof aboutContent.story === "string" && aboutContent.story.length > 100);
check("About page opening follows draft", "Kenali Dinar lebih dekat", aboutContent.heroTitle, aboutContent.heroTitle === "Kenali Dinar lebih dekat");
check("media metadata count", 42, media.length, media.length === 42);
check("dinar-media storage object count", media.length, mediaObjectPaths.length, mediaObjectPaths.length === media.length);
check("dinar-originals storage objects", 0, originalObjectPaths.length, originalObjectPaths.length === 0);
const mediaPaths = new Set(media.map((item) => item.storage_path));
const storagePathSet = new Set(mediaObjectPaths);
const missingStorage = [...mediaPaths].filter((item) => !storagePathSet.has(item));
check("media metadata/storage path parity", 0, missingStorage, missingStorage.length === 0);

const siteSetting = siteSettings.find((item) => item.setting_key === "site");
check("brand tagline follows draft", "Wedding, Makeup & Kebaya Atelier di Malang", siteSetting?.value?.tagline, siteSetting?.value?.tagline === "Wedding, Makeup & Kebaya Atelier di Malang");
const testimonials = siteSetting?.value?.testimonials;
check("testimonial content count", site.testimonials.length, Array.isArray(testimonials) ? testimonials.length : 0, Array.isArray(testimonials) && testimonials.length === site.testimonials.length);
const normalizedTestimonials = Array.isArray(testimonials) ? testimonials.map((item) => ({ name: item.name, quote: item.quote })) : [];
const normalizedSourceTestimonials = site.testimonials.map((item) => ({ name: item.name, quote: item.quote }));
check("testimonial text parity", normalizedSourceTestimonials, normalizedTestimonials, JSON.stringify(normalizedSourceTestimonials) === JSON.stringify(normalizedTestimonials));
const contact = siteSetting?.value?.contact;
check("WhatsApp contact parity", site.contact.wa, contact?.wa, site.contact.wa === contact?.wa);

const publicSiteUrl = (process.env.PUBLIC_SITE_URL || "https://dinar-weddover-website.vercel.app").replace(/\/$/, "");
const smokeRoutes = [
  "/", "/katalog/", "/paket-wedding/", "/price-list/", "/layanan/makeup/",
  "/layanan/kebaya-busana/", "/tentang-dinar/", "/kontak/", "/admin/",
  "/admin/login/", "/admin/catalog/", "/admin/media/", "/admin/pages/", "/admin/packages/",
];
const productionRoutes = await Promise.all(smokeRoutes.map(async (route) => {
  try {
    const response = await fetch(`${publicSiteUrl}${route}`, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    return { route, status: response.status, final_path: new URL(response.url).pathname };
  } catch (error) {
    return { route, status: 0, error: error instanceof Error ? error.message : "request failed" };
  }
}));
for (const result of productionRoutes) {
  check(`HTTP ${result.route}`, 200, result.status, result.status === 200);
}

const report = {
  created_at: new Date().toISOString(),
  project_ref: new URL(supabaseUrl).hostname.split(".")[0],
  counts: {
    published_pages: publishedPages.length,
    homepage_sections: homepageSections,
    catalog_items: catalogRows.length,
    published_services: publishedServices.length,
    packages: packageRows.length,
    package_items: packageItemRows.length,
    pricing_items: pricingRows.length,
    media_rows: media.length,
    dinar_media_objects: mediaObjectPaths.length,
    public_package_view: publicPackages.length,
    public_pricing_view: publicPricing.length,
    testimonials: Array.isArray(testimonials) ? testimonials.length : 0,
  },
  checks,
  production_routes: { base_url: publicSiteUrl, results: productionRoutes },
  summary: { passed: checks.filter((item) => item.status === "PASS").length, failed: checks.filter((item) => item.status === "FAIL").length },
};
const backupDirectory = path.join(root, ".local-backups");
await mkdir(backupDirectory, { recursive: true });
const reportPath = path.join(backupDirectory, `cms-parity-${new Date().toISOString().replaceAll(":", "-")}.json`);
await writeFile(reportPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ report_path: path.relative(root, reportPath), counts: report.counts, summary: report.summary, failed_checks: checks.filter((item) => item.status === "FAIL") }, null, 2));
if (report.summary.failed > 0) process.exitCode = 1;
