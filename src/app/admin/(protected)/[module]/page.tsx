import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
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
  type?: "text" | "number" | "textarea" | "checkbox" | "select" | "image";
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
    title: "Pages",
    table: "pages",
    orderColumn: "path",
    fields: [
      { name: "path", label: "URL halaman", required: true },
      { name: "title", label: "Judul halaman", required: true },
      { name: "subtitle", label: "Subjudul / deskripsi", type: "textarea" },
    ],
  },
  catalog: {
    title: "Catalog",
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
    title: "Services",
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
    title: "Wedding Packages",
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
      { name: "display_order", label: "Urutan", type: "number" },
    ],
  },
  seo: {
    title: "SEO & Metadata",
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
  homepage: "Homepage Builder",
  media: "Media Library",
  settings: "Website Settings",
  navigation: "Navigation Manager",
  testimonials: "Testimonials",
  activity: "Activity Log",
};

function valueFor(record: Record<string, unknown> | null, field: Field) {
  const value = record?.[field.name];
  if (value === null || value === undefined) {
    if (field.type === "checkbox") return false;
    if (field.type === "number") return field.name === "display_order" ? 0 : "";
    return "";
  }
  return value;
}

function EditorField({
  field,
  record,
  media,
}: {
  field: Field;
  record: Record<string, unknown> | null;
  media: { id: string; filename: string }[];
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

  if (field.type === "textarea") {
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

  if (field.type === "select" || field.type === "image") {
    const options =
      field.type === "image"
        ? [{ value: "", label: "Pilih media..." }, ...media.map((item) => ({
            value: item.id,
            label: item.filename,
          }))]
        : field.options ?? [];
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
  media: { id: string; filename: string }[];
}) {
  return (
    <details className="admin-record">
      <summary>
        <span>
          <strong>{String(record?.name ?? record?.title ?? record?.code ?? record?.path ?? "Item baru")}</strong>
          <small>{String(record?.status ?? record?.category ?? record?.slug ?? "")}</small>
        </span>
        <span className="admin-record__edit">{record ? "Edit" : "Tambah"}</span>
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
        <button className="admin-button admin-button--primary" type="submit">
          {module === "pages" ? "Simpan sebagai draft" : "Simpan perubahan"}
        </button>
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
    error?: string;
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
      .order("created_at", { ascending: false }),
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
        supabase.from("pages").select("id, title, subtitle, content").eq("path", "/").single(),
        supabase.from("media").select("id, filename").order("filename").limit(500),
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
        pageTitle={page.title}
        pageSubtitle={page.subtitle ?? ""}
        sections={sections}
        media={mediaData}
        saved={notifications.saved === "1"}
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
      return <WebsiteSettingsEditor value={value} saved={notifications.saved === "1"} />;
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
  const { data, error } = await supabase
    .from(definition.table)
    .select("*")
    .order(definition.orderColumn, { ascending: true })
    .limit(200);
  if (error) throw new Error(`Could not load ${definition.title}: ${error.message}`);

  const { data: mediaData, error: mediaError } = await supabase
    .from("media")
    .select("id, filename")
    .order("filename", { ascending: true })
    .limit(500);
  if (mediaError) throw new Error(`Could not load media options: ${mediaError.message}`);

  return (
    <section className="admin-content">
      <ModuleHeading
        title={definition.title}
        description={`Kelola konten ${definition.title.toLowerCase()} yang disimpan di database.`}
      />
      {notifications.saved && <p className="admin-alert" role="status">Perubahan disimpan sebagai draft.</p>}
      {notifications.published && <p className="admin-alert" role="status">Halaman berhasil diterbitkan.</p>}
      {notifications.unpublished && <p className="admin-alert" role="status">Halaman telah disembunyikan dari publik.</p>}
      <div className="admin-record-list">
        {data.map((record) => (
          <div className="admin-record-wrap" key={record.id}>
            <RecordForm
              module={module}
              fields={definition.fields}
              record={record}
              media={mediaData}
            />
            {module === "pages" && (
              <div className="admin-record__actions">
                <form action={publishPage}>
                  <input type="hidden" name="id" value={record.id} />
                  <button className="admin-button admin-button--primary" type="submit">Terbitkan</button>
                </form>
                <form action={unpublishPage}>
                  <input type="hidden" name="id" value={record.id} />
                  <button className="admin-button admin-button--secondary" type="submit">Unpublish</button>
                </form>
              </div>
            )}
          </div>
        ))}
        {data.length === 0 && <p className="admin-empty">Belum ada data di modul ini.</p>}
      </div>
      <section className="admin-add-record">
        <h2>Tambah item</h2>
        <RecordForm
          module={module}
          fields={definition.fields}
          record={null}
          media={mediaData}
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
