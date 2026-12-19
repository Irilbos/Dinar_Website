import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { catalog, catalogPhotoFallbacks } from "../src/data/catalog.ts";
import { catalogAdditions } from "../src/data/catalog-additions.ts";
import { makeupCatalog } from "../src/data/public-listings.ts";
import { publicWisudaPackage } from "../src/data/public-listings.ts";
import { wedding } from "../src/data/packages.ts";
import { pengantin, serviceHighlights, wisuda } from "../src/data/services.ts";

type Backup = {
  project_ref: string;
  tables: Record<string, Record<string, unknown>[]>;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const backupPath = process.env.CMS_BACKUP_PATH;
const applyChanges = process.argv.includes("--apply");

if (!supabaseUrl || !serviceRoleKey || !backupPath) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and CMS_BACKUP_PATH locally.");
}

const projectRef = new URL(supabaseUrl).hostname.split(".")[0];
const backup = JSON.parse(await readFile(backupPath, "utf8")) as Backup;
if (backup.project_ref !== projectRef) {
  throw new Error(`Backup belongs to ${backup.project_ref}; configured Supabase project is ${projectRef}.`);
}
for (const requiredTable of ["catalog_items", "services", "wedding_packages", "package_items"]) {
  if (!Array.isArray(backup.tables[requiredTable])) throw new Error(`Backup is missing ${requiredTable}.`);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const plan: string[] = [];

async function updateById(
  table: string,
  id: string,
  backupTable: string,
  fields: Record<string, unknown>,
  compareFields: string[],
): Promise<boolean> {
  const backupRow = backup.tables[backupTable].find((row) => row.id === id);
  if (!backupRow) throw new Error(`Backup does not contain ${table} record ${id}.`);
  const { data: current, error: readError } = await supabase.from(table).select("*").eq("id", id).single();
  if (readError) throw new Error(`Could not read ${table} record ${id}: ${readError.message}`);
  if (Object.entries(fields).every(([field, value]) => JSON.stringify(current[field]) === JSON.stringify(value))) return false;
  for (const field of compareFields) {
    if (JSON.stringify(current[field]) !== JSON.stringify(backupRow[field])) {
      throw new Error(`${table}.${field} changed after backup for ${id}; refusing to overwrite it.`);
    }
  }
  if (!applyChanges) return true;
  const { error } = await supabase.from(table).update(fields).eq("id", id);
  if (error) throw new Error(`Could not update ${table} record ${id}: ${error.message}`);
  return true;
}

const catalogSources = [...catalog, ...catalogAdditions, ...makeupCatalog];
const backedCatalog = backup.tables.catalog_items;
const { data: currentCatalog, error: catalogReadError } = await supabase.from("catalog_items").select("*");
if (catalogReadError) throw new Error(`Could not read catalog items: ${catalogReadError.message}`);
const { data: currentMedia, error: mediaReadError } = await supabase
  .from("media")
  .select("id, filename, bucket_id, storage_path");
if (mediaReadError) throw new Error(`Could not read media records: ${mediaReadError.message}`);
const currentCatalogByCode = new Map(currentCatalog.map((row) => [row.code, row]));
const mediaByFilename = new Map(currentMedia.map((row) => [row.filename, row]));
const catalogRowsToRestore: Record<string, unknown>[] = [];
const catalogImagesToRestore: { id: string; image_id: string | null; image_path: string }[] = [];

for (const source of catalogSources) {
  const backupRow = backedCatalog.find((row) => row.code === source.kode);
  if (!backupRow) throw new Error(`Backup does not contain catalog item ${source.kode}.`);
  const expectedFields: Record<string, unknown> = {
    name: source.nama,
    category_slug: source.kategori,
    transaction_type: source.transaksi,
    price: source.harga ?? null,
    price_verified: source.verif === true,
    price_published: source.published === true,
    tayang: source.tayang !== false,
    starting_price: source.mulai === true,
    rating: source.rating ?? null,
    description: source.kelengkapan ?? "",
  };
  const nonPhotoFields = Object.entries(expectedFields).filter(([key, value]) =>
    JSON.stringify(backupRow[key]) !== JSON.stringify(value),
  );
  if (nonPhotoFields.length > 0) {
    throw new Error(`Backup catalog item ${source.kode} no longer matches its source fields: ${nonPhotoFields.map(([key]) => key).join(", ")}.`);
  }

  const filename = source.foto?.split("/").at(-1) || catalogPhotoFallbacks[source.kode] || "";
  const media = filename ? mediaByFilename.get(filename) : undefined;
  if (filename && !media) throw new Error(`Media record for ${source.kode} (${filename}) is missing.`);
  const imageId = media?.id ?? null;
  const imagePath = media
    ? supabase.storage.from(media.bucket_id).getPublicUrl(media.storage_path).data.publicUrl
    : "";
  const current = currentCatalogByCode.get(source.kode);
  if (!current) {
    catalogRowsToRestore.push({ ...backupRow, ...expectedFields, image_id: imageId, image_path: imagePath });
    plan.push(`Restore missing catalog item ${source.kode} from the verified backup.`);
    continue;
  }

  const unexpectedChanges = Object.entries(expectedFields).filter(([key, value]) =>
    JSON.stringify(current[key]) !== JSON.stringify(value),
  );
  if (unexpectedChanges.length > 0) {
    throw new Error(`Catalog item ${source.kode} has edits outside the photo mapping; refusing to overwrite: ${unexpectedChanges.map(([key]) => key).join(", ")}.`);
  }
  if (current.image_id !== imageId || current.image_path !== imagePath) {
    catalogImagesToRestore.push({ id: String(current.id), image_id: imageId, image_path: imagePath });
    plan.push(`Restore the source photo mapping for catalog item ${source.kode}.`);
  }
}

if (applyChanges && catalogRowsToRestore.length > 0) {
  const { error } = await supabase.from("catalog_items").insert(catalogRowsToRestore);
  if (error) throw new Error(`Could not restore missing catalog items: ${error.message}`);
}
if (applyChanges) {
  for (const row of catalogImagesToRestore) {
    const { error } = await supabase.from("catalog_items")
      .update({ image_id: row.image_id, image_path: row.image_path })
      .eq("id", row.id);
    if (error) throw new Error(`Could not restore catalog photo mapping: ${error.message}`);
  }
}

for (const code of ["KW-01", "BH-01", "BW-01"]) {
  const source = catalogSources.find((item) => item.kode === code);
  const row = backedCatalog.find((item) => item.code === code);
  if (!source || !row || source.tayang === false || row.tayang !== false) continue;
  const changed = await updateById("catalog_items", String(row.id), "catalog_items", { tayang: true }, ["code", "tayang"]);
  if (changed) plan.push(`Show ${code} in the public catalog (the source does not mark it hidden).`);
}

const bridal = backedCatalog.find((item) => item.code === "MU-08");
if (bridal && bridal.name === "Make Up Sunda Siger Hijab") {
  const changed = await updateById("catalog_items", String(bridal.id), "catalog_items", { name: "Bridal1" }, ["code", "name"]);
  if (changed) plan.push("Rename MU-08 from the duplicated Sunda Siger label to Bridal1, as specified in the brief.");
}

const serviceSlug = (title: string) => title === "Make Up"
  ? "makeup-pengantin"
  : title === "Vendor Kolaborasi"
    ? "kolaborasi-vendor"
    : title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const { data: currentServices, error: serviceReadError } = await supabase.from("services").select("*");
if (serviceReadError) throw new Error(`Could not read services: ${serviceReadError.message}`);
const backupServices = backup.tables.services;
for (const [index, source] of serviceHighlights.entries()) {
  const slug = serviceSlug(source.title);
  const current = currentServices.find((item) => item.slug === slug) ?? currentServices.find((item) =>
    slug === "kolaborasi-vendor" && ["vendor-kolaborasi", "kolaborasi-vendor"].includes(item.slug),
  );
  const fields = {
    slug,
    name: source.title,
    description: source.description,
    cta_label: source.cta,
    cta_href: source.href,
    is_published: true,
    display_order: index,
  };
  if (!current) {
    plan.push(`Create published service “${source.title}”.`);
    if (applyChanges) {
      const { error } = await supabase.from("services").insert(fields);
      if (error) throw new Error(`Could not create service ${source.title}: ${error.message}`);
    }
    continue;
  }
  const backed = backupServices.find((item) => item.id === current.id);
  if (!backed) throw new Error(`Backup does not contain current service ${current.slug}.`);
  const changed = Object.entries(fields).some(([key, value]) => current[key] !== value);
  if (!changed) continue;
  for (const key of ["slug", "name", "description", "cta_label", "cta_href", "is_published", "display_order"]) {
    if (JSON.stringify(current[key]) !== JSON.stringify(backed[key])) {
      throw new Error(`services.${key} changed after backup for ${current.slug}; refusing to overwrite it.`);
    }
  }
  plan.push(`Restore the original live-site description and CTA for “${source.title}”.`);
  if (applyChanges) {
    const { error } = await supabase.from("services").update(fields).eq("id", current.id);
    if (error) throw new Error(`Could not update service ${source.title}: ${error.message}`);
  }
}

for (const slug of ["makeup-wisuda-acara", "paket-wedding"]) {
  const current = currentServices.find((item) => item.slug === slug && item.is_published);
  if (!current) continue;
  const backed = backupServices.find((item) => item.id === current.id);
  if (!backed || current.is_published !== backed.is_published) {
    throw new Error(`Service ${slug} changed after backup; refusing to hide it.`);
  }
  plan.push(`Hide the noncanonical duplicate service “${current.name}” from the homepage; keep its record.`);
  if (applyChanges) {
    const { error } = await supabase.from("services").update({ is_published: false }).eq("id", current.id);
    if (error) throw new Error(`Could not hide service ${slug}: ${error.message}`);
  }
}

const makeupPackages = [
  ...wisuda.map((item, index) => ({
    type: "makeup",
    slug: `makeup-wisuda-${item.id}`,
    name: item.nama,
    description: item.fasilitas,
    price: item.harga,
    verified: item.verif,
    order: 20 + index,
    items: [{ label: item.fasilitas, description: "" }],
  })),
  ...pengantin.map((item, index) => ({
    type: "makeup",
    slug: `makeup-pengantin-${item.id}`,
    name: item.nama,
    description: item.fasilitas,
    price: item.harga,
    verified: item.verif,
    order: 23 + index,
    items: [{ label: item.fasilitas, description: "" }],
  })),
];

const silverPackage = backup.tables.wedding_packages.find((item) => item.slug === "wedding-silver");
if (silverPackage && typeof silverPackage.id === "string") {
  const source = wedding.find((item) => item.id === "silver");
  if (!source) throw new Error("The legacy Silver package source is unavailable.");
  if (silverPackage.description !== source.rangkaian) {
    const changed = await updateById("wedding_packages", silverPackage.id, "wedding_packages", { description: source.rangkaian }, ["slug", "description"]);
    if (changed) plan.push("Restore the Silver package description exactly from the legacy source.");
  }
}

const { data: currentPackages, error: packageReadError } = await supabase.from("wedding_packages").select("id, slug");
if (packageReadError) throw new Error(`Could not read packages: ${packageReadError.message}`);
for (const item of makeupPackages) {
  if (currentPackages.some((current) => current.slug === item.slug)) continue;
  plan.push(`Restore missing makeup package “${item.name}” with its legacy price and inclusions.`);
  if (!applyChanges) continue;
  const { data: created, error } = await supabase.from("wedding_packages").insert({
    slug: item.slug,
    package_type: item.type,
    name: item.name,
    description: item.description,
    price: item.price,
    price_verified: item.verified,
    price_published: true,
    starting_price: false,
    is_published: true,
    show_on_homepage: false,
    display_order: item.order,
  }).select("id").single();
  if (error) throw new Error(`Could not restore package ${item.name}: ${error.message}`);
  const { error: itemError } = await supabase.from("package_items").insert(item.items.map((packageItem, index) => ({
    package_id: created.id,
    label: packageItem.label,
    description: packageItem.description,
    is_optional: false,
    display_order: index,
  })));
  if (itemError) throw new Error(`Package ${item.name} was created but its inclusions could not be saved: ${itemError.message}`);
}

if (publicWisudaPackage.id !== "website-wisuda") {
  throw new Error("The restored website makeup package does not match the known legacy source.");
}


console.log(JSON.stringify({
  mode: applyChanges ? "apply" : "dry-run",
  project_ref: projectRef,
  planned_changes: plan,
  count: plan.length,
}, null, 2));
