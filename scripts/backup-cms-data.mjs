import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(projectRoot, ".local-backups");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const tables = [
  "admin_profiles",
  "pages",
  "page_sections",
  "media",
  "catalog_categories",
  "catalog_items",
  "services",
  "wedding_packages",
  "package_items",
  "pricing_items",
  "site_settings",
  "seo_metadata",
  "content_revisions",
  "activity_logs",
];

async function readTable(table) {
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .range(offset, offset + 999);
    if (error) throw new Error(`Could not back up ${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows;
}

async function readBucket(bucket) {
  const objects = [];
  async function walk(prefix = "") {
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await supabase.storage
        .from(bucket)
        .list(prefix, { limit: 1000, offset });
      if (error) throw new Error(`Could not back up ${bucket}/${prefix}: ${error.message}`);
      for (const entry of data) {
        const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (!entry.id && !entry.metadata) {
          await walk(fullPath);
        } else {
          objects.push({
            path: fullPath,
            id: entry.id,
            created_at: entry.created_at,
            updated_at: entry.updated_at,
            last_accessed_at: entry.last_accessed_at,
            metadata: entry.metadata,
          });
        }
      }
      if (data.length < 1000) break;
    }
  }
  await walk();
  return objects;
}

const backup = {
  created_at: new Date().toISOString(),
  project_ref: new URL(url).hostname.split(".")[0],
  tables: {},
  storage: {},
};
for (const table of tables) {
  backup.tables[table] = await readTable(table);
  console.log(`Backed up ${table}: ${backup.tables[table].length} rows`);
}
for (const bucket of ["dinar-media", "dinar-originals"]) {
  backup.storage[bucket] = await readBucket(bucket);
  console.log(`Backed up ${bucket} object metadata: ${backup.storage[bucket].length} objects`);
}

await mkdir(outputDirectory, { recursive: true });
const stamp = backup.created_at.replace(/[:.]/g, "-");
const outputPath = path.join(outputDirectory, `cms-backup-${stamp}.json`);
const storageDirectory = path.join(outputDirectory, `storage-${stamp}`);
let storedBytes = 0;
for (const [bucket, objects] of Object.entries(backup.storage)) {
  for (const object of objects) {
    const filePath = path.resolve(storageDirectory, bucket, ...object.path.split("/"));
    const relativePath = path.relative(storageDirectory, filePath);
    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      throw new Error(`Unsafe storage path encountered in bucket ${bucket}.`);
    }
    const { data, error } = await supabase.storage.from(bucket).download(object.path);
    if (error) throw new Error(`Could not back up ${bucket}/${object.path}: ${error.message}`);
    const bytes = new Uint8Array(await data.arrayBuffer());
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, bytes, { flag: "wx" });
    storedBytes += bytes.byteLength;
  }
}
await writeFile(outputPath, JSON.stringify(backup, null, 2), { flag: "wx" });
console.log(`Backup written to ${path.relative(projectRoot, outputPath)}`);
console.log(`Storage files written under ${path.relative(projectRoot, storageDirectory)} (${storedBytes} bytes)`);
