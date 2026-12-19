import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { AdminNotice, AdminSubmitButton } from "@/components/admin/AdminFeedback";
import { RecordActions } from "@/components/admin/RecordActions";
import { MediaUploadPicker } from "@/components/admin/MediaUploadPicker";
import { Photo } from "@/components/ui/Photo";
import {
  HomepageEditor,
  NavigationEditor,
  TestimonialsEditor,
  WebsiteSettingsEditor,
} from "@/components/admin/SiteSettingsEditors";
import { siteValueSchema } from "@/lib/cms/site-settings";
import { publishPage, saveCmsRecord, unpublishPage } from "../cms-actions";

type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "textarea" | "json" | "checkbox" | "select" | "image";
  required?: boolean;
  options?: { label: string; value: string }[];
};

const categoryOptions = [
  ["pengantin", "Busana Pengantin"],
  ["wisuda", "Kebaya Wisuda"],
  ["bridesmaids", "Bridesmaids"],
  ["among", "Among & Keluarga"],
  ["rtw", "Ready-to-Wear"],
  ["pria", "Busana Pria"],
  ["makeup", "Makeup Pengantin"],
].map(([value, label]) => ({ value, label }));

const moduleDefinitions: Record<
  string,
  { title: string; table: string; fields: Field[]; orderColumn: string }
> = {
  pages: {
    title: "Halaman",
    table: "pages",
    orderColumn: "path",
    fields: [
      { name: "path", label: "URL halaman", required: true },
      { name: "title", label: "Judul halaman", required: true },
      { name: "subtitle", label: "Subjudul / deskripsi", type: "textarea" },
      { name: "content_json", label: "Konten halaman (JSON)", type: "json" },
    ],
  },
  catalog: {
    title: "Katalog",
    table: "catalog_items",
    orderColumn: "display_order",
    fields: [
      { name: "code", label: "Kode", required: true },
      { name: "name", label: "Nama item", required: true },
      { name: "category_slug", label: "Kategori", type: "select", options: categoryOptions },
      {
        name: "transaction_type",
        label: "Jenis transaksi",
        type: "select",
        options: [
          { value: "sewa", label: "Sewa" },
          { value: "sewabaru", label: "Sewa baru" },
          { value: "beli", label: "Beli" },
          { value: "custom", label: "Jahit custom" },
          { value: "order", label: "Order makeup" },
        ],
      },
      { name: "price", label: "Harga (Rupiah)", type: "number" },
      { name: "price_verified", label: "Harga terverifikasi", type: "checkbox" },
      { name: "price_published", label: "Tampilkan harga", type: "checkbox" },
      { name: "starting_price", label: "Tandai sebagai harga mulai", type: "checkbox" },
      { name: "tayang", label: "Tampilkan item di katalog", type: "checkbox" },
      { name: "description", label: "Kelengkapan / deskripsi", type: "textarea" },
      { name: "image_id", label: "Foto item", type: "image" },
      { name: "display_order", label: "Urutan", type: "number" },
    ],
  },
  services: {
    title: "Layanan",
    table: "services",
    orderColumn: "display_order",
    fields: [
      { name: "slug", label: "Slug", required: true },
      { name: "name", label: "Nama layanan", required: true },
      { name: "description", label: "Deskripsi", type: "textarea" },
      { name: "price", label: "Harga (Rupiah)", type: "number" },
      { name: "price_verified", label: "Harga terverifikasi", type: "checkbox" },
      { name: "image_id", label: "Foto utama", type: "image" },
      { name: "cta_label", label: "Teks tombol", type: "text" },
      { name: "cta_href", label: "Tautan tombol", type: "text" },
      { name: "is_published", label: "Tampilkan layanan", type: "checkbox" },
      { name: "display_order", label: "Urutan", type: "number" },
    ],
  },
  packages: {
    title: "Paket Wedding",
    table: "wedding_packages",
    orderColumn: "display_order",
    fields: [
      { name: "slug", label: "Slug", required: true },
      {
        name: "package_type",
        label: "Jenis paket",
        type: "select",
        options: [
          { value: "wedding", label: "Wedding" },
          { value: "bundling", label: "Bundling" },
          { value: "clothing", label: "Busana" },
          { value: "makeup", label: "Makeup" },
        ],
      },
      { name: "name", label: "Nama paket", required: true },
      { name: "description", label: "Deskripsi / rangkaian", type: "textarea" },
      { name: "price", label: "Harga (Rupiah)", type: "number" },
      { name: "price_verified", label: "Harga terverifikasi", type: "checkbox" },
      { name: "price_published", label: "Tampilkan harga", type: "checkbox" },
      { name: "starting_price", label: "Tandai sebagai harga mulai", type: "checkbox" },
      { name: "image_id", label: "Foto paket", type: "image" },
      { name: "show_on_homepage", label: "Tampilkan di beranda", type: "checkbox" },
      { name: "is_published", label: "Tampilkan paket", type: "checkbox" },
      { name: "display_order", label: "Urutan", type: "number" },
      { name: "items", label: "Item paket (Nama | rincian | opsional)", type: "textarea" },
    ],
  },
  pricing: {
    title: "Price List",
    table: "pricing_items",
    orderColumn: "display_order",
    fields: [
      { name: "category", label: "Kategori harga", required: true },
      { name: "name", label: "Nama", required: true },
      { name: "description", label: "Keterangan", type: "textarea" },
      { name: "price", label: "Harga (Rupiah)", type: "number" },
      { name: "price_verified", label: "Harga terverifikasi", type: "checkbox" },
      { name: "price_published", label: "Tampilkan harga", type: "checkbox" },
      { name: "starting_price", label: "Tandai sebagai harga mulai", type: "checkbox" },
      { name: "unit", label: "Satuan", type: "text" },
      { name: "details", label: "Data tambahan (JSON)", type: "json" },
      { name: "display_order", label: "Urutan", type: "number" },
    ],
  },
  seo: {
    title: "SEO & metadata",
    table: "seo_metadata",
    orderColumn: "path",
    fields: [
      { name: "path", label: "URL halaman", required: true },
      { name: "title", label: "SEO title" },
      { name: "description", label: "Meta description", type: "textarea" },
      { name: "canonical_url", label: "Canonical URL" },
      { name: "open_graph_title", label: "Open Graph title" },
      { name: "open_graph_description", label: "Open Graph description", type: "textarea" },
      { name: "allow_indexing", label: "Izinkan mesin pencari mengindeks", type: "checkbox" },
    ],
  },
};

const specialModules: Record<string, string> = {
  homepage: "Beranda",
  media: "Pustaka media",
  settings: "Kontak",
  navigation: "Menu website",
  testimonials: "Testimoni",
  activity: "Aktivitas",
};

function valueFor(record: Record<string, unknown> | null, field: Field) {
  if (field.name === "content_json") return JSON.stringify(record?.content ?? {}, null, 2);
  const value = record?.[field.name];
  if (value === null || value === undefined) {
    if (field.type === "checkbox") return false;
    if (field.type === "number") return field.name === "display_order" ? 0 : "";
    return "";
  }
  if (field.type === "json") return JSON.stringify(value, null, 2);
  return value;
}

function EditorField({
  field,
  record,
  media,
}: {
  field: Field;
  record: Record<string, unknown> | null;
  media: { id: string; filename: string; url: string }[];
}) {
  const value = valueFor(record, field);
  const className = "admin-field";

  if (field.type === "checkbox") {
    return (
      <label className="admin-checkbox">
        <input
          type="checkbox"
          name={field.name}
          defaultChecked={value === true}
        />
        <span>{field.label}</span>
      </label>
    );
  }

  if (field.type === "textarea" || field.type === "json") {
    return (
      <label className={className}>
        {field.label}
        <textarea
          name={field.name}
          defaultValue={String(value)}
          required={field.required}
          rows={3}
        />
      </label>
    );
  }

  if (field.type === "image") {
    return <MediaUploadPicker name={field.name} label={field.label} media={media} value={String(value)} imageUrl={String(record?.image_path ?? "")} />;
  }

  if (field.type === "select") {
    const options = field.options ?? [];
    return (
      <label className={className}>
        {field.label}
        <select name={field.name} defaultValue={String(value)} required={field.required}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className={className}>
      {field.label}
      <input
        type={field.type ?? "text"}
        name={field.name}
        defaultValue={String(value)}
        required={field.required}
        min={field.type === "number" ? 0 : undefined}
        step={field.type === "number" && field.name !== "display_order" ? 1000 : 1}
      />
    </label>
  );
}

function RecordForm({
  module,
  fields,
  record,
  media,
}: {
  module: string;
  fields: Field[];
  record: Record<string, unknown> | null;
  media: { id: string; filename: string; url: string }[];
}) {
  const catalogItem = module === "catalog" && record !== null;
  const price = typeof record?.price === "number" ? record.price : Number(record?.price);
  return (
    <details className={`admin-record${catalogItem ? " admin-record--catalog" : ""}`}>
      <summary>
        {catalogItem && (
          <Photo
            src={typeof record.image_path === "string" ? record.image_path : ""}
            alt={`${String(record.name ?? "Item katalog")}, pratinjau katalog`}
            ratio="3 / 4"
            className="admin-record__preview"
            sizes="160px"
          />
        )}
        <span>
          <strong>{String(record?.name ?? record?.title ?? record?.code ?? record?.path ?? "Item baru")}</strong>
          {catalogItem ? (
            <>
              <small>Kode {String(record.code ?? "—")}</small>
              <small>{String(record.category_slug ?? "")} · {String(record.transaction_type ?? "")}</small>
              <small className="admin-record__price">{Number.isFinite(price) && price > 0 ? `${record?.starting_price ? "Mulai " : ""}Rp${new Intl.NumberFormat("id-ID").format(price)}` : "Harga belum diatur"}</small>
            </>
          ) : (
            <small>{String(record?.status ?? record?.category ?? record?.slug ?? "")}</small>
          )}
        </span>
        <span className="admin-record__edit">{record ? "Ubah item" : "Tambah"}</span>
      </summary>
      <form action={saveCmsRecord} className="admin-record__form">
        <input type="hidden" name="module" value={module} />
        {typeof record?.id === "string" && (
          <input type="hidden" name="id" value={record.id} />
        )}
        <div className="admin-form-grid">
          {fields.map((field) => (
            <EditorField
              key={field.name}
              field={field}
              record={record}
              media={media}
            />
          ))}
        </div>
        <AdminSubmitButton>
          {module === "pages" ? "Simpan sebagai draft" : "Simpan perubahan"}
        </AdminSubmitButton>
      </form>
    </details>
  );
}

export default async function AdminModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<{
    saved?: string;
    published?: string;
    unpublished?: string;
    deleted?: string;
    duplicated?: string;
    error?: string;
    page?: string;
    type?: string;
    path?: string;
  }>;
}) {
  await requireAdmin();
  const { module } = await params;
  const notifications = await searchParams;

  if (module === "media") {
    const supabase = await createClient();
    const [{ data, error }, { data: usage, error: usageError }] = await Promise.all([
      supabase
      .from("media")
      .select("id, bucket_id, storage_path, filename, mime_type, file_size, width, height, alt_text, description, created_at")
      .order("created_at", { ascending: false })
      .limit(500),
      supabase.from("media_usage").select("image_id, entity_type, label"),
    ]);
    if (error) throw new Error(`Could not load media library: ${error.message}`);
    if (usageError) throw new Error(`Could not load media usage: ${usageError.message}`);
    const usageByImageId = new Map<string, { entity_type: string; label: string }[]>();
    for (const reference of usage) {
      const current = usageByImageId.get(reference.image_id) ?? [];
      current.push({ entity_type: reference.entity_type, label: reference.label });
      usageByImageId.set(reference.image_id, current);
    }

    return (
      <MediaLibrary
        items={data.map((item) => ({
          id: item.id,
          filename: item.filename,
          mime_type: item.mime_type,
          file_size: item.file_size,
          width: item.width,
          height: item.height,
          alt_text: item.alt_text,
          description: item.description,
          created_at: item.created_at,
          public_url: supabase.storage
            .from(item.bucket_id)
            .getPublicUrl(item.storage_path).data.publicUrl,
          usage: usageByImageId.get(item.id) ?? [],
        }))}
      />
    );
  }

  if (module === "activity") {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("activity_logs")
      .select("id, actor_id, action, entity_type, created_at, details")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(`Could not load activity log: ${error.message}`);
    return (
      <section className="admin-content">
        <ModuleHeading title={specialModules.activity} description="Riwayat perubahan administrasi. Log tidak dapat diedit dari dashboard." />
        <div className="admin-panel">
          {data.map((item) => (
            <article className="admin-activity-row" key={item.id}>
              <strong>{item.action.replaceAll("_", " ")}</strong>
              <span>{item.entity_type}</span>
              <time dateTime={item.created_at}>
                {new Intl.DateTimeFormat("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Jakarta",
                }).format(new Date(item.created_at))}
              </time>
            </article>
          ))}
          {data.length === 0 && <p className="admin-empty">Belum ada aktivitas.</p>}
        </div>
      </section>
    );
  }

  if (module === "homepage") {
    const supabase = await createClient();
    const [{ data: page, error: pageError }, { data: mediaData, error: mediaError }] =
      await Promise.all([
        supabase.from("pages").select("id, title, subtitle, content, status").eq("path", "/").single(),
        supabase.from("media").select("id, filename, bucket_id, storage_path").order("filename").limit(500),
      ]);
    if (pageError) throw new Error(`Could not load homepage content: ${pageError.message}`);
    if (mediaError) throw new Error(`Could not load homepage media: ${mediaError.message}`);
    const content = z.record(z.string(), z.unknown()).parse(page.content);
    const sections = z
      .array(z.record(z.string(), z.unknown()))
      .parse(content.sections ?? [])
      .map((section) => ({
        ...section,
        key: z.string().regex(/^[a-z0-9-]+$/).parse(section.key),
      }));
    return (
      <HomepageEditor
        pageId={page.id}
        pageStatus={page.status}
        pageTitle={page.title}
        pageSubtitle={page.subtitle ?? ""}
        sections={sections}
        media={mediaData.map((item) => ({
          id: item.id,
          filename: item.filename,
          url: supabase.storage.from(item.bucket_id).getPublicUrl(item.storage_path).data.publicUrl,
        }))}
        saved={notifications.saved === "1"}
        published={notifications.published}
        unpublished={notifications.unpublished}
        error={notifications.error}
      />
    );
  }

  if (["settings", "navigation", "testimonials"].includes(module)) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("setting_key", "site")
      .single();
    if (error) throw new Error(`Could not load website settings: ${error.message}`);
    const value = siteValueSchema.parse(data.value);
    if (module === "settings") {
      return <WebsiteSettingsEditor value={value} saved={notifications.saved === "1"} error={notifications.error} />;
    }
    if (module === "navigation") {
      return (
        <NavigationEditor
          value={value}
          saved={notifications.saved === "1"}
          error={notifications.error}
        />
      );
    }
    return (
      <TestimonialsEditor
        value={value}
        saved={notifications.saved === "1"}
        error={notifications.error}
      />
    );
  }

  const definition = moduleDefinitions[module];
  if (!definition) notFound();

  const supabase = await createClient();
  const pageNumber = Math.max(0, Number.parseInt(notifications.page ?? "0", 10) || 0);
  const pageSize = 40;
  const packageType = notifications.type === "all"
    ? null
    : ["wedding", "bundling", "clothing", "makeup"].includes(notifications.type ?? "wedding")
      ? notifications.type ?? "wedding"
      : "wedding";
  let recordQuery = supabase
    .from(definition.table)
    .select("*", { count: "exact" })
    .order(definition.orderColumn, { ascending: true });
  if (module === "packages" && packageType) recordQuery = recordQuery.eq("package_type", packageType);
  if (module === "pages" && notifications.path && /^\/[a-z0-9/-]+\/$/.test(notifications.path)) {
    recordQuery = recordQuery.eq("path", notifications.path);
  }
  const { data, error, count } = await recordQuery.range(pageNumber * pageSize, pageNumber * pageSize + pageSize - 1);
  if (error) throw new Error(`Could not load ${definition.title}: ${error.message}`);

  let records = data as Record<string, unknown>[];
  if (module === "packages" && records.length > 0) {
    const packageIds = records.map((record) => String(record.id));
    const { data: packageItems, error: itemError } = await supabase
      .from("package_items")
      .select("package_id, label, description, is_optional, display_order")
      .in("package_id", packageIds)
      .order("display_order", { ascending: true });
    if (itemError) throw new Error(`Could not load package inclusions: ${itemError.message}`);
    const itemsByPackage = new Map<string, string[]>();
    for (const item of packageItems) {
      const values = itemsByPackage.get(item.package_id) ?? [];
      values.push(`${item.label} | ${item.description}${item.is_optional ? " | opsional" : ""}`);
      itemsByPackage.set(item.package_id, values);
    }
    records = records.map((record) => ({
      ...record,
      items: (itemsByPackage.get(String(record.id)) ?? []).join("\n"),
    }));
  }

  const { data: mediaData, error: mediaError } = await supabase
    .from("media")
    .select("id, filename, bucket_id, storage_path")
    .order("filename", { ascending: true })
    .limit(500);
  if (mediaError) throw new Error(`Could not load media options: ${mediaError.message}`);
  const mediaOptions = mediaData.map((item) => ({
    id: item.id,
    filename: item.filename,
    url: supabase.storage.from(item.bucket_id).getPublicUrl(item.storage_path).data.publicUrl,
  }));

  return (
    <section className="admin-content">
      <ModuleHeading
        title={module === "pages" && notifications.path ? `Edit halaman ${notifications.path}` : definition.title}
        description={module === "services"
          ? "Kelola enam layanan utama yang tampil di website. Halaman Makeup dan Kebaya & Busana bisa dibuka dari tautan di bawah."
          : module === "pages" && notifications.path
            ? "Edit judul dan deskripsi halaman. Simpan sebagai draft, lalu terbitkan setelah diperiksa."
            : `Kelola ${definition.title.toLowerCase()} yang tersimpan di website.`}
      />
      {module === "services" && (
        <div className="admin-quick-links" aria-label="Halaman layanan">
          <Link className="admin-button admin-button--secondary" href="/admin/pages/?path=%2Flayanan%2Fmakeup%2F">Edit halaman Makeup</Link>
          <Link className="admin-button admin-button--secondary" href="/admin/pages/?path=%2Flayanan%2Fkebaya-busana%2F">Edit halaman Kebaya & Busana</Link>
        </div>
      )}
      <AdminNotice message={
        notifications.saved ? "Perubahan berhasil disimpan." :
        notifications.published ? "Halaman berhasil diterbitkan." :
        notifications.unpublished ? "Halaman telah disembunyikan dari publik." :
        notifications.deleted ? "Item berhasil dihapus." :
        notifications.duplicated ? "Duplikat berhasil dibuat sebagai draft atau item tersembunyi." :
        notifications.error === "delete" ? "Item tidak dapat dihapus karena masih digunakan atau terjadi kesalahan." :
        notifications.error === "duplicate" ? "Item gagal diduplikasi. Periksa nilai unik dan coba lagi." :
        notifications.error === "save" ? "Perubahan gagal disimpan. Periksa data lalu coba lagi." : ""
      } tone={notifications.error ? "error" : "success"} />
      {module === "packages" && (
        <nav className="admin-filter-tabs" aria-label="Filter jenis paket">
          {[ ["all", "Semua"], ["wedding", "Wedding"], ["bundling", "Bundling"], ["clothing", "Busana"], ["makeup", "Makeup"] ].map(([type, label]) => (
            <Link key={type} className={`admin-filter-tab${(type === "all" ? !packageType : packageType === type) ? " is-active" : ""}`} href={`/admin/packages/?type=${type}`}>
              {label}
            </Link>
          ))}
        </nav>
      )}
      <div className={module === "catalog" ? "admin-catalog-grid" : "admin-record-list"}>
        {records.map((record) => (
          <div className={`admin-record-wrap${module === "catalog" ? " admin-record-wrap--catalog" : ""}`} key={String(record.id)}>
            <RecordForm
              module={module}
              fields={definition.fields}
              record={record}
              media={mediaOptions}
            />
            {module === "pages" && (
              <div className="admin-record__actions">
                <form action={publishPage}>
                  <input type="hidden" name="id" value={String(record.id)} />
                  <input type="hidden" name="returnTo" value="/admin/pages/" />
                  <button className="admin-button admin-button--primary" type="submit">Terbitkan</button>
                </form>
                <form action={unpublishPage}>
                  <input type="hidden" name="id" value={String(record.id)} />
                  <input type="hidden" name="returnTo" value="/admin/pages/" />
                  <button className="admin-button admin-button--secondary" type="submit">Unpublish</button>
                </form>
              </div>
            )}
            {module !== "pages" && typeof record.id === "string" && (
              <RecordActions module={module} id={record.id} />
            )}
          </div>
        ))}
        {records.length === 0 && <p className="admin-empty">Belum ada data di modul ini.</p>}
      </div>
      {(count ?? 0) > pageSize && (
        <nav className="admin-pagination" aria-label="Halaman konten">
          <span>{pageNumber + 1} / {Math.ceil((count ?? 0) / pageSize)} · {count} item</span>
          <Link
            aria-disabled={pageNumber === 0}
            className="admin-button admin-button--secondary"
            href={`/admin/${module}/?type=${packageType ?? "all"}&page=${Math.max(0, pageNumber - 1)}`}
          >Sebelumnya</Link>
          <Link
            aria-disabled={pageNumber + 1 >= Math.ceil((count ?? 0) / pageSize)}
            className="admin-button admin-button--secondary"
            href={`/admin/${module}/?type=${packageType ?? "all"}&page=${pageNumber + 1}`}
          >Berikutnya</Link>
        </nav>
      )}
      <section className="admin-add-record">
        <h2>Tambah item</h2>
        <RecordForm
          module={module}
          fields={definition.fields}
          record={null}
          media={mediaOptions}
        />
      </section>
    </section>
  );
}

function ModuleHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-eyebrow">CONTENT MANAGEMENT</p>
        <h1 className="admin-page-title">{title}</h1>
        <p className="admin-page-description">{description}</p>
      </div>
    </div>
  );
}
