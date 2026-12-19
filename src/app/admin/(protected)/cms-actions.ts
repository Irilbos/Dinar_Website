"use server";

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { safeWebsiteHref, siteValueSchema } from "@/lib/cms/site-settings";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

const uuid = z.string().uuid();
const requiredText = z.string().trim().min(1).max(5000);
const optionalText = z.string().trim().max(5000);
const money = z.preprocess(
  (value) => (value === "" || value == null ? null : Number(value)),
  z.number().finite().nonnegative().nullable(),
);
const integer = z.preprocess(
  (value) => Number(value),
  z.number().int().min(0).max(100000),
);
const safeSlug = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const moduleSchema = z.enum([
  "pages",
  "catalog",
  "services",
  "packages",
  "pricing",
  "seo",
]);

type ModuleName = z.infer<typeof moduleSchema>;

const tableForModule: Record<ModuleName, string> = {
  pages: "pages",
  catalog: "catalog_items",
  services: "services",
  packages: "wedding_packages",
  pricing: "pricing_items",
  seo: "seo_metadata",
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function checked(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function adminReturnPath(formData: FormData) {
  const requested = text(formData, "returnTo");
  return ["/admin/pages/", "/admin/about/", "/admin/homepage/"].includes(requested)
    ? requested
    : "/admin/pages/";
}

async function selectedImage(supabase: Awaited<ReturnType<typeof createClient>>, value: string) {
  if (!value) return { image_id: null, image_path: "" };
  const id = uuid.parse(value);
  const { data, error } = await supabase
    .from("media")
    .select("id, bucket_id, storage_path")
    .eq("id", id)
    .single();
  if (error) throw new Error(`Selected media could not be loaded: ${error.message}`);

  const { data: urlData } = supabase.storage
    .from(data.bucket_id)
    .getPublicUrl(data.storage_path);
  return { image_id: data.id, image_path: urlData.publicUrl };
}

async function saveRevision(
  supabase: Awaited<ReturnType<typeof createClient>>,
  moduleName: ModuleName,
  entityId: string,
  actorId: string,
  snapshot: unknown,
) {
  const { data: latest, error: latestError } = await supabase
    .from("content_revisions")
    .select("revision_number")
    .eq("entity_type", moduleName)
    .eq("entity_id", entityId)
    .order("revision_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestError) {
    throw new Error(`Could not load content history: ${latestError.message}`);
  }

  const revisionNumber = (latest?.revision_number ?? 0) + 1;
  const { error } = await supabase.from("content_revisions").insert({
    entity_type: moduleName,
    entity_id: entityId,
    revision_number: revisionNumber,
    snapshot,
    created_by: actorId,
  });
  if (error) throw new Error(`Could not save content history: ${error.message}`);
}

async function logActivity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
) {
  const { error } = await supabase.from("activity_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
  });
  if (error) console.error(`Could not save activity log entry: ${error.message}`);
}

function publicRoutes(moduleName: ModuleName, pathValue?: string) {
  if (moduleName === "pages" && pathValue) return [pathValue];
  if (moduleName === "catalog") return ["/katalog", "/price-list", "/"];
  if (moduleName === "services") return ["/", "/layanan/makeup", "/layanan/kebaya-busana"];
  if (moduleName === "packages") return ["/", "/paket-wedding", "/price-list"];
  if (moduleName === "pricing") return ["/", "/price-list"];
  if (moduleName === "seo") return [pathValue ?? "/"];
  return [];
}

function revalidateCmsModule(moduleName: ModuleName) {
  const tagByModule: Partial<Record<ModuleName, string>> = {
    pages: "cms-pages",
    catalog: "cms-catalog",
    services: "cms-services",
    packages: "cms-packages",
    pricing: "cms-pricing",
  };
  const tag = tagByModule[moduleName];
  if (tag) revalidateTag(tag, "max");
}

async function saveCmsRecordImpl(formData: FormData) {
  const profile = await requireAdmin();
  const moduleName = moduleSchema.parse(text(formData, "module"));
  const rawId = text(formData, "id");
  const id = rawId ? uuid.parse(rawId) : null;
  const supabase = await createClient();
  let payload: Record<string, unknown>;

  if (moduleName === "pages") {
    const pathValue = z
      .string()
      .trim()
      .regex(/^\/(?:[a-z0-9-]+\/?)*$/)
      .parse(text(formData, "path"));
    const values = z
      .object({ title: requiredText, subtitle: optionalText })
      .parse({
        title: text(formData, "title"),
        subtitle: text(formData, "subtitle"),
      });
    const contentSource = text(formData, "content_json").trim();
    let content: Record<string, unknown> = {};
    if (contentSource) {
      let parsedContent: unknown;
      try {
        parsedContent = JSON.parse(contentSource);
      } catch {
        redirect("/admin/pages/?error=save");
      }
      content = z.record(z.string(), z.unknown()).parse(parsedContent);
    }
    payload = {
      ...values,
      content,
      path: pathValue.endsWith("/") ? pathValue : `${pathValue}/`,
      status: "draft",
      updated_by: profile.user_id,
    };
  } else if (moduleName === "catalog") {
    const values = z
      .object({
        code: z.string().trim().min(1).max(40),
        name: requiredText,
        category_slug: z.enum([
          "pengantin",
          "wisuda",
          "bridesmaids",
          "among",
          "rtw",
          "pria",
          "makeup",
        ]),
        transaction_type: z.enum(["sewa", "sewabaru", "beli", "custom", "order"]),
        price: money,
        description: optionalText,
        display_order: integer,
      })
      .parse({
        code: text(formData, "code"),
        name: text(formData, "name"),
        category_slug: text(formData, "category_slug"),
        transaction_type: text(formData, "transaction_type"),
        price: text(formData, "price"),
        description: text(formData, "description"),
        display_order: text(formData, "display_order"),
      });
    payload = {
      ...values,
      price_verified: checked(formData, "price_verified"),
      price_published: checked(formData, "price_published"),
      tayang: checked(formData, "tayang"),
      starting_price: checked(formData, "starting_price"),
      ...await selectedImage(supabase, text(formData, "image_id")),
      updated_by: profile.user_id,
    };
  } else if (moduleName === "services") {
    const values = z
      .object({
        slug: safeSlug,
        name: requiredText,
        description: optionalText,
        price: money,
        cta_label: optionalText,
        cta_href: z.string().trim().max(500).refine(
          (href) => !href || safeWebsiteHref.safeParse(href).success,
          "Tautan harus relatif atau menggunakan HTTPS.",
        ),
        display_order: integer,
      })
      .parse({
        slug: text(formData, "slug"),
        name: text(formData, "name"),
        description: text(formData, "description"),
        price: text(formData, "price"),
        cta_label: text(formData, "cta_label"),
        cta_href: text(formData, "cta_href"),
        display_order: text(formData, "display_order"),
      });
    const image = await selectedImage(supabase, text(formData, "image_id"));
    payload = {
      ...values,
      ...image,
      price_verified: checked(formData, "price_verified"),
      is_published: checked(formData, "is_published"),
      updated_by: profile.user_id,
    };
  } else if (moduleName === "packages") {
    const values = z
      .object({
        slug: safeSlug,
        package_type: z.enum(["wedding", "bundling", "clothing", "makeup"]),
        name: requiredText,
        description: optionalText,
        price: money,
        display_order: integer,
      })
      .parse({
        slug: text(formData, "slug"),
        package_type: text(formData, "package_type"),
        name: text(formData, "name"),
        description: text(formData, "description"),
        price: text(formData, "price"),
        display_order: text(formData, "display_order"),
      });
    const image = await selectedImage(supabase, text(formData, "image_id"));
    payload = {
      ...values,
      ...image,
      price_verified: checked(formData, "price_verified"),
      price_published: checked(formData, "price_published"),
      starting_price: checked(formData, "starting_price"),
      is_published: checked(formData, "is_published"),
      show_on_homepage: checked(formData, "show_on_homepage"),
      updated_by: profile.user_id,
    };
    const itemLines = text(formData, "items").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (itemLines.length > 100) redirect("/admin/packages/?error=save");
    const labels = new Set<string>();
    payload.package_items = itemLines.map((line, index) => {
      const [rawLabel = "", rawDescription = "", rawOptional = ""] = line.split("|").map((part) => part.trim());
      const label = z.string().min(1).max(200).parse(rawLabel);
      if (labels.has(label.toLocaleLowerCase())) throw new Error("Package inclusions must have unique labels.");
      labels.add(label.toLocaleLowerCase());
      return {
        label,
        description: z.string().max(1000).parse(rawDescription),
        is_optional: /^(yes|ya|optional|opsional)$/i.test(rawOptional),
        display_order: index,
      };
    });
  } else if (moduleName === "pricing") {
    const values = z
      .object({
        category: z.string().trim().min(1).max(80),
        name: requiredText,
        description: optionalText,
        price: money,
        unit: z.string().trim().max(80),
        display_order: integer,
        details: z.string().max(10000),
      })
      .parse({
        category: text(formData, "category"),
        name: text(formData, "name"),
        description: text(formData, "description"),
        price: text(formData, "price"),
        unit: text(formData, "unit"),
        display_order: text(formData, "display_order"),
        details: text(formData, "details"),
      });
    let details: Record<string, unknown> = {};
    if (values.details.trim()) {
      const parsedDetails = z.record(z.string(), z.unknown()).safeParse(JSON.parse(values.details));
      if (!parsedDetails.success) redirect("/admin/pricing/?error=save");
      details = parsedDetails.data;
    }
    payload = {
      ...values,
      details,
      price_verified: checked(formData, "price_verified"),
      price_published: checked(formData, "price_published"),
      starting_price: checked(formData, "starting_price"),
      updated_by: profile.user_id,
    };
  } else {
    const pathValue = z
      .string()
      .trim()
      .regex(/^\/(?:[a-z0-9-]+\/?)*$/)
      .parse(text(formData, "path"));
    const values = z
      .object({
        title: optionalText,
        description: optionalText,
        canonical_url: z.string().trim().max(1000),
        open_graph_title: optionalText,
        open_graph_description: optionalText,
      })
      .parse({
        title: text(formData, "title"),
        description: text(formData, "description"),
        canonical_url: text(formData, "canonical_url"),
        open_graph_title: text(formData, "open_graph_title"),
        open_graph_description: text(formData, "open_graph_description"),
      });
    payload = {
      ...values,
      path: pathValue.endsWith("/") ? pathValue : `${pathValue}/`,
      allow_indexing: checked(formData, "allow_indexing"),
      updated_by: profile.user_id,
    };
  }

  const table = tableForModule[moduleName];
  const packageItems = moduleName === "packages" ? payload.package_items as {
    label: string; description: string; is_optional: boolean; display_order: number;
  }[] : null;
  if (moduleName === "packages") delete payload.package_items;
  let entityId = id;
  let previous: Record<string, unknown> | null = null;
  if (id) {
    const { data, error } = await supabase.from(table).select("*").eq("id", id).single();
    if (error) throw new Error(`Could not load record before saving: ${error.message}`);
    previous = data;
    await saveRevision(supabase, moduleName, id, profile.user_id, data);
    const { error: updateError } = await supabase.from(table).update(payload).eq("id", id);
    if (updateError) throw new Error(`Could not save changes: ${updateError.message}`);
  } else {
    if (moduleName !== "seo") payload.created_by = profile.user_id;
    const { data, error } = await supabase.from(table).insert(payload).select("id").single();
    if (error) throw new Error(`Could not create record: ${error.message}`);
    entityId = data.id;
  }

  if (moduleName === "packages" && entityId && packageItems) {
    const { error: itemsError } = await supabase.rpc("replace_package_items", {
      p_package_id: entityId,
      p_items: packageItems,
    });
    if (itemsError) throw new Error(`Could not save package inclusions: ${itemsError.message}`);
  }

  const routeValue =
    moduleName === "pages" || moduleName === "seo"
      ? String(payload.path)
      : previous && typeof previous.path === "string"
        ? previous.path
        : undefined;
  await logActivity(
    supabase,
    profile.user_id,
    id ? `${moduleName}_updated` : `${moduleName}_created`,
    moduleName,
    entityId,
  );

  revalidateCmsModule(moduleName);
  for (const route of publicRoutes(moduleName, routeValue)) revalidatePath(route);
  revalidatePath(`/admin/${moduleName}`);
  redirect(`/admin/${moduleName}/?saved=1`);
}

function redirectSignal(error: unknown) {
  return Boolean(
    error && typeof error === "object" && "digest" in error &&
    typeof error.digest === "string" && error.digest.startsWith("NEXT_REDIRECT"),
  );
}

export async function saveCmsRecord(formData: FormData) {
  try {
    await saveCmsRecordImpl(formData);
  } catch (error) {
    if (redirectSignal(error)) throw error;
    console.error("CMS record save failed", error);
    const moduleName = moduleSchema.safeParse(text(formData, "module"));
    redirect(`/admin/${moduleName.success ? moduleName.data : ""}/?error=save`);
  }
}

export async function deleteCmsRecord(formData: FormData) {
  const profile = await requireAdmin();
  const moduleName = moduleSchema.exclude(["pages"]).parse(text(formData, "module"));
  const id = uuid.parse(text(formData, "id"));
  const supabase = await createClient();
  const table = tableForModule[moduleName];
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) {
    console.error(`Could not delete ${moduleName} record`, error);
    redirect(`/admin/${moduleName}/?error=delete`);
  }
  const { error: logError } = await supabase.from("activity_logs").insert({
    actor_id: profile.user_id,
    action: `${moduleName}_deleted`,
    entity_type: moduleName,
    entity_id: id,
  });
  if (logError) console.error(`Could not log ${moduleName} delete: ${logError.message}`);
  for (const route of publicRoutes(moduleName)) revalidatePath(route);
  revalidateCmsModule(moduleName);
  revalidatePath(`/admin/${moduleName}`);
  redirect(`/admin/${moduleName}/?deleted=1`);
}

export async function duplicateCmsRecord(formData: FormData) {
  const profile = await requireAdmin();
  const moduleName = moduleSchema.exclude(["pages"]).parse(text(formData, "module"));
  const id = uuid.parse(text(formData, "id"));
  const supabase = await createClient();
  const table = tableForModule[moduleName];
  const { data: original, error: loadError } = await supabase.from(table).select("*").eq("id", id).single();
  if (loadError) redirect(`/admin/${moduleName}/?error=duplicate`);
  const clone = { ...original } as Record<string, unknown>;
  for (const key of ["id", "created_at", "updated_at", "published_at", "published_by"]) delete clone[key];
  if (moduleName !== "seo") clone.created_by = profile.user_id;
  clone.updated_by = profile.user_id;
  const suffix = randomUUID().slice(0, 6);
  if (moduleName === "catalog") clone.code = `${String(clone.code).slice(0, 30)}-${suffix.toUpperCase()}`;
  else if (moduleName === "seo") clone.path = `${String(clone.path).replace(/\/$/, "")}-copy-${suffix}/`;
  else if ("slug" in clone) clone.slug = `${String(clone.slug).slice(0, 50)}-copy-${suffix}`;
  if ("name" in clone) clone.name = `${String(clone.name).slice(0, 180)} (Salinan)`;
  if (moduleName === "services" || moduleName === "packages") clone.is_published = false;
  if (moduleName === "catalog") clone.tayang = false;
  const { data: created, error } = await supabase.from(table).insert(clone).select("id").single();
  if (error) {
    console.error(`Could not duplicate ${moduleName} record`, error);
    redirect(`/admin/${moduleName}/?error=duplicate`);
  }
  if (moduleName === "packages") {
    const { data: items, error: itemsError } = await supabase.from("package_items").select("label, description, is_optional, display_order").eq("package_id", id);
    if (itemsError) redirect(`/admin/${moduleName}/?error=duplicate`);
    if (items.length) {
      const { error: copyItemsError } = await supabase.from("package_items").insert(items.map((item) => ({ ...item, package_id: created.id })));
      if (copyItemsError) redirect(`/admin/${moduleName}/?error=duplicate`);
    }
  }
  const { error: logError } = await supabase.from("activity_logs").insert({ actor_id: profile.user_id, action: `${moduleName}_duplicated`, entity_type: moduleName, entity_id: created.id });
  if (logError) console.error(`Could not log ${moduleName} duplicate: ${logError.message}`);
  revalidatePath(`/admin/${moduleName}`);
  for (const route of publicRoutes(moduleName)) revalidatePath(route);
  revalidateCmsModule(moduleName);
  redirect(`/admin/${moduleName}/?duplicated=1`);
}

async function publishPageImpl(formData: FormData) {
  const returnTo = adminReturnPath(formData);
  const profile = await requireAdmin();
  const id = uuid.parse(text(formData, "id"));
  const supabase = await createClient();
  const { data: page, error: loadError } = await supabase
    .from("pages")
    .select("*")
    .eq("id", id)
    .single();
  if (loadError) throw new Error(`Could not load page for publishing: ${loadError.message}`);

  await saveRevision(supabase, "pages", id, profile.user_id, page);
  const { error } = await supabase
    .from("pages")
    .update({
      status: "published",
      published_title: page.title,
      published_subtitle: page.subtitle,
      published_content: page.content,
      published_at: new Date().toISOString(),
      published_by: profile.user_id,
      updated_by: profile.user_id,
    })
    .eq("id", id);
  if (error) throw new Error(`Could not publish page: ${error.message}`);

  await logActivity(supabase, profile.user_id, "page_published", "pages", id);
  revalidatePath(page.path);
  revalidateTag("cms-pages", "max");
  revalidatePath("/sitemap.xml");
  redirect(`${returnTo}?published=1`);
}

async function unpublishPageImpl(formData: FormData) {
  const returnTo = adminReturnPath(formData);
  const profile = await requireAdmin();
  const id = uuid.parse(text(formData, "id"));
  const supabase = await createClient();
  const { data: page, error: loadError } = await supabase
    .from("pages")
    .select("*")
    .eq("id", id)
    .single();
  if (loadError) throw new Error(`Could not load page for unpublishing: ${loadError.message}`);

  await saveRevision(supabase, "pages", id, profile.user_id, page);
  const { error } = await supabase
    .from("pages")
    .update({ status: "unpublished", updated_by: profile.user_id })
    .eq("id", id);
  if (error) throw new Error(`Could not unpublish page: ${error.message}`);

  await logActivity(supabase, profile.user_id, "page_unpublished", "pages", id);
  revalidatePath(page.path);
  revalidateTag("cms-pages", "max");
  revalidatePath("/sitemap.xml");
  redirect(`${returnTo}?unpublished=1`);
}

async function saveAboutPageImpl(formData: FormData) {
  const profile = await requireAdmin();
  const id = uuid.parse(text(formData, "id"));
  const values = z.object({
    heroTitle: z.string().trim().min(1).max(200),
    title: z.string().trim().min(1).max(200),
    subtitle: z.string().trim().min(1).max(1000),
    story: z.string().trim().max(5000),
    values: z.array(z.string().trim().min(1).max(500)).max(12),
    heroImageId: z.string().trim().max(64),
    heroImageAlt: z.string().trim().max(300),
  }).parse({
    heroTitle: text(formData, "hero_title"),
    title: text(formData, "seo_title"),
    subtitle: text(formData, "subtitle"),
    story: text(formData, "story"),
    values: text(formData, "values").split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
    heroImageId: text(formData, "hero_image_id"),
    heroImageAlt: text(formData, "hero_image_alt"),
  });
  const supabase = await createClient();
  const { data: page, error: loadError } = await supabase.from("pages")
    .select("*").eq("id", id).eq("path", "/tentang-dinar/").single();
  if (loadError) throw new Error(`Could not load About page: ${loadError.message}`);

  const currentContent = page.content && typeof page.content === "object" && !Array.isArray(page.content)
    ? page.content as Record<string, unknown>
    : {};
  const currentAbout = currentContent.about && typeof currentContent.about === "object" && !Array.isArray(currentContent.about)
    ? currentContent.about as Record<string, unknown>
    : {};
  const image = values.heroImageId ? await selectedImage(supabase, values.heroImageId) : null;
  const content = {
    ...currentContent,
    about: {
      ...currentAbout,
      heroTitle: values.heroTitle,
      story: values.story,
      values: values.values,
      ...(image ? { heroImageId: image.image_id, heroImage: image.image_path } : {}),
      heroImageAlt: values.heroImageAlt,
    },
  };

  await saveRevision(supabase, "pages", id, profile.user_id, page);
  const { error } = await supabase.from("pages").update({
    title: values.title,
    subtitle: values.subtitle,
    content,
    status: "draft",
    updated_by: profile.user_id,
  }).eq("id", id);
  if (error) throw new Error(`Could not save About page draft: ${error.message}`);

  await logActivity(supabase, profile.user_id, "about_page_draft_saved", "pages", id);
  revalidatePath("/admin/about");
  revalidateTag("cms-pages", "max");
  redirect("/admin/about/?saved=1");
}

async function loadSiteValue(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("setting_key", "site")
    .single();
  if (error) throw new Error(`Could not load website settings: ${error.message}`);
  return siteValueSchema.parse(data.value);
}

async function saveSiteValue(
  supabase: Awaited<ReturnType<typeof createClient>>,
  actorId: string,
  value: z.infer<typeof siteValueSchema>,
  action: string,
) {
  const { error } = await supabase
    .from("site_settings")
    .update({ value, updated_by: actorId })
    .eq("setting_key", "site");
  if (error) throw new Error(`Could not save website settings: ${error.message}`);

  await logActivity(supabase, actorId, action, "site_settings", null);
  revalidatePath("/", "layout");
  revalidateTag("cms-site", "max");
  revalidatePath("/sitemap.xml");
}

async function saveWebsiteSettingsImpl(formData: FormData) {
  const profile = await requireAdmin();
  const supabase = await createClient();
  const current = await loadSiteValue(supabase);
  const values = z
    .object({
      name: z.string().trim().min(1).max(120),
      tagline: z.string().trim().max(200),
      description: z.string().trim().max(1000),
      wa: z.string().trim().regex(/^\d{8,16}$/),
      waTampil: z.string().trim().max(40),
      email: z.string().trim().email().max(254),
      alamat: z.string().trim().min(1).max(300),
      instagram1: z.string().trim().url().max(500).refine((url) => url.startsWith("https://")),
      instagram2: z.string().trim().url().max(500).refine((url) => url.startsWith("https://")),
      addressLine: z.string().trim().max(300),
      copyright: z.string().trim().max(300),
      whatsappGreeting: z.string().trim().max(500),
    })
    .parse({
      name: text(formData, "name"),
      tagline: text(formData, "tagline"),
      description: text(formData, "description"),
      wa: text(formData, "wa"),
      waTampil: text(formData, "waTampil"),
      email: text(formData, "email"),
      alamat: text(formData, "alamat"),
      instagram1: text(formData, "instagram1"),
      instagram2: text(formData, "instagram2"),
      addressLine: text(formData, "addressLine"),
      copyright: text(formData, "copyright"),
      whatsappGreeting: text(formData, "whatsappGreeting"),
    });

  const next = siteValueSchema.parse({
    ...current,
    name: values.name,
    tagline: values.tagline,
    description: values.description,
    addressLine: values.addressLine,
    copyright: values.copyright,
    whatsappGreeting: values.whatsappGreeting,
    contact: {
      ...current.contact,
      wa: values.wa,
      waTampil: values.waTampil,
      email: values.email,
      alamat: values.alamat,
      ig: [
        { label: current.contact.ig[0]?.label ?? "", url: values.instagram1 },
        { label: current.contact.ig[1]?.label ?? "", url: values.instagram2 },
      ],
    },
  });
  await saveSiteValue(supabase, profile.user_id, next, "site_settings_updated");
  redirect("/admin/settings/?saved=1");
}

async function saveTestimonialsImpl(formData: FormData) {
  const profile = await requireAdmin();
  const supabase = await createClient();
  const current = await loadSiteValue(supabase);
  const count = z.coerce.number().int().min(0).max(30).parse(text(formData, "count"));
  const testimonials: { name: string; quote: string }[] = [];

  for (let index = 0; index < count; index += 1) {
    if (checked(formData, `remove_${index}`)) continue;
    const name = text(formData, `name_${index}`).trim();
    const quote = text(formData, `quote_${index}`).trim();
    if (!name && !quote) continue;
    if (!name || !quote) {
      redirect("/admin/testimonials/?error=incomplete");
    }
    testimonials.push(
      z.object({
        name: z.string().min(1).max(120),
        quote: z.string().min(1).max(1000),
      }).parse({ name, quote }),
    );
  }

  const newName = text(formData, "new_name").trim();
  const newQuote = text(formData, "new_quote").trim();
  if (newName || newQuote) {
    if (!newName || !newQuote) redirect("/admin/testimonials/?error=incomplete");
    testimonials.push(
      z.object({
        name: z.string().min(1).max(120),
        quote: z.string().min(1).max(1000),
      }).parse({ name: newName, quote: newQuote }),
    );
  }

  const next = siteValueSchema.parse({ ...current, testimonials });
  await saveSiteValue(supabase, profile.user_id, next, "testimonials_updated");
  redirect("/admin/testimonials/?saved=1");
}

async function saveNavigationImpl(formData: FormData) {
  const profile = await requireAdmin();
  const supabase = await createClient();
  const current = await loadSiteValue(supabase);
  const count = z.coerce.number().int().min(1).max(30).parse(text(formData, "count"));
  const nav: {
    label: string;
    href: string;
    children?: { label: string; href: string }[];
  }[] = [];

  for (let index = 0; index < count; index += 1) {
    const label = text(formData, `label_${index}`).trim();
    const href = text(formData, `href_${index}`).trim();
    if (!label && !href) continue;
    if (!label || !href) redirect("/admin/navigation/?error=incomplete");
    const childrenCount = z.coerce.number().int().min(0).max(30).parse(
      text(formData, `children_count_${index}`),
    );
    const children: { label: string; href: string }[] = [];
    for (let childIndex = 0; childIndex < childrenCount; childIndex += 1) {
      const childLabel = text(formData, `child_label_${index}_${childIndex}`).trim();
      const childHref = text(formData, `child_href_${index}_${childIndex}`).trim();
      if (!childLabel && !childHref) continue;
      if (!childLabel || !childHref) redirect("/admin/navigation/?error=incomplete");
      children.push({
        label: z.string().min(1).max(80).parse(childLabel),
        href: safeWebsiteHref.parse(childHref),
      });
    }
    const item = {
      label: z.string().min(1).max(80).parse(label),
      href: safeWebsiteHref.parse(href),
      ...(children.length > 0 ? { children } : {}),
    };
    nav.push(item);
  }

  if (nav.length === 0) redirect("/admin/navigation/?error=incomplete");
  const next = siteValueSchema.parse({ ...current, nav });
  await saveSiteValue(supabase, profile.user_id, next, "navigation_updated");
  redirect("/admin/navigation/?saved=1");
}

async function saveHomepageImpl(formData: FormData) {
  const profile = await requireAdmin();
  const supabase = await createClient();
  const { data: page, error: loadError } = await supabase
    .from("pages")
    .select("*")
    .eq("path", "/")
    .single();
  if (loadError) throw new Error(`Could not load homepage content: ${loadError.message}`);

  const content = z.record(z.string(), z.unknown()).parse(page.content);
  const pageTitle = z.string().trim().min(1).max(200).parse(text(formData, "page_title"));
  const pageSubtitle = z.string().trim().max(1000).parse(text(formData, "page_subtitle"));
  const sections = z
    .array(z.record(z.string(), z.unknown()))
    .parse(content.sections ?? []);

  const updatedSections = [];
  for (const [index, section] of sections.entries()) {
    const key = z.string().regex(/^[a-z0-9-]+$/).parse(section.key);
    const title = text(formData, `title_${key}`);
    const description = text(formData, `description_${key}`);
    const imageId = text(formData, `image_${key}`);
    const orderValue = text(formData, `order_${key}`);
    const nextSection: Record<string, unknown> = {
      ...section,
      title: title || section.title || "",
      description: description || section.description || "",
      is_visible: checked(formData, `visible_${key}`),
      display_order: z.coerce.number().int().min(0).max(100).parse(orderValue || String(index)),
    };

    const itemsValue = text(formData, `items_${key}`).trim();
    if (itemsValue) {
      let parsedItems: unknown;
      try {
        parsedItems = JSON.parse(itemsValue);
      } catch {
        redirect("/admin/homepage/?error=save");
      }
      nextSection.items = z.array(z.record(z.string(), z.unknown())).max(100).parse(parsedItems);
    }
    if (key === "services" || key === "price-examples") {
      const count = z.coerce.number().int().min(1).max(4).parse(text(formData, `cards_${key}_count`));
      nextSection.items = Array.from({ length: count }, (_, itemIndex) => {
        if (key === "services") {
          const previous = Array.isArray(section.items) && section.items[itemIndex] && typeof section.items[itemIndex] === "object"
            ? section.items[itemIndex] as Record<string, unknown>
            : {};
          return {
            ...previous,
            number: String(itemIndex + 1).padStart(2, "0"),
            title: z.string().trim().min(1).max(120).parse(text(formData, `card_services_title_${itemIndex}`)),
            description: z.string().trim().max(600).parse(text(formData, `card_services_description_${itemIndex}`)),
            cta: z.string().trim().min(1).max(100).parse(text(formData, `card_services_cta_${itemIndex}`)),
            href: safeWebsiteHref.parse(text(formData, `card_services_href_${itemIndex}`)),
          };
        }
        const source = z.enum([
          "package:makeup-wisuda-lily",
          "package:makeup-pengantin-nonpaes",
          "package:wedding-silver",
          "pricing:jahit:Kebaya",
        ]).parse(text(formData, `card_price-examples_source_${itemIndex}`));
        return {
          label: z.string().trim().min(1).max(120).parse(text(formData, `card_price-examples_label_${itemIndex}`)),
          source,
          detail: z.string().trim().max(500).parse(text(formData, `card_price-examples_detail_${itemIndex}`)),
          href: safeWebsiteHref.parse(text(formData, `card_price-examples_href_${itemIndex}`)),
        };
      });
    }
    if (formData.has(`body_${key}`)) {
      nextSection.body = z.string().trim().max(2500).parse(text(formData, `body_${key}`));
    }
    if (formData.has(`points_${key}`)) {
      nextSection.points = text(formData, `points_${key}`)
        .split(/\r?\n/)
        .map((point) => point.trim())
        .filter(Boolean)
        .map((point) => z.string().max(300).parse(point));
    }

    if (imageId) {
      const selected = await selectedImage(supabase, imageId);
      nextSection.image_id = selected.image_id;
      nextSection.image = selected.image_path;
    }
    if (key === "hero") {
      nextSection.eyebrow = text(formData, "hero_eyebrow").trim().slice(0, 160);
      nextSection.title = z.string().trim().min(1).max(200).parse(text(formData, "hero_title"));
      nextSection.description = z.string().trim().max(1000).parse(text(formData, "hero_description"));
      nextSection.primaryCta = {
        label: z.string().trim().min(1).max(100).parse(text(formData, "hero_primary_label")),
        href: safeWebsiteHref.parse(text(formData, "hero_primary_href")),
      };
      nextSection.secondaryCta = {
        label: z.string().trim().min(1).max(100).parse(text(formData, "hero_secondary_label")),
        href: "/kontak/",
      };
    }
    updatedSections.push(nextSection);
  }
  updatedSections.sort(
    (left, right) =>
      Number(left.display_order ?? 0) - Number(right.display_order ?? 0),
  );

  await saveRevision(supabase, "pages", page.id, profile.user_id, page);
  const { error } = await supabase
    .from("pages")
    .update({
      title: pageTitle,
      subtitle: pageSubtitle,
      content: { ...content, sections: updatedSections },
      status: "draft",
      updated_by: profile.user_id,
    })
    .eq("id", page.id);
  if (error) throw new Error(`Could not save homepage draft: ${error.message}`);

  await logActivity(supabase, profile.user_id, "homepage_draft_saved", "pages", page.id);
  revalidatePath("/admin/homepage");
  revalidateTag("cms-pages", "max");
  redirect("/admin/homepage/?saved=1");
}

const mediaText = z.string().trim().max(500);
const maxImageBytes = 10 * 1024 * 1024;
const rasterMimeByFormat: Record<string, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function safeFilename(filename: string) {
  const basename = filename.split(/[\\/]/).at(-1) ?? "image";
  const sanitized = basename
    .normalize("NFKC")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-120);
  return sanitized || "image";
}

function sha256(bytes: Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}

function findImageReferences(value: unknown, id: string, storagePath: string, path = ""): string[] {
  if (typeof value === "string") {
    return value === id || value.includes(storagePath) ? [path || "content"] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findImageReferences(item, id, storagePath, `${path}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) =>
      findImageReferences(item, id, storagePath, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

async function findDuplicateMedia(
  supabase: Awaited<ReturnType<typeof createClient>>,
  checksum: string,
) {
  const { data, error } = await supabase
    .from("media")
    .select("id, filename")
    .eq("checksum", checksum)
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Could not check for duplicate media: ${error.message}`);
  return data;
}

async function storeMediaRecord(
  supabase: Awaited<ReturnType<typeof createClient>>,
  profileId: string,
  values: {
    storagePath: string;
    filename: string;
    mimeType: string;
    bytes: Uint8Array;
    width: number | null;
    height: number | null;
    altText: string;
    description: string;
    originalBucketId?: string;
    originalStoragePath?: string | null;
  },
) {
  const checksum = sha256(values.bytes);
  const duplicate = await findDuplicateMedia(supabase, checksum);
  if (duplicate) {
    return { status: "duplicate" as const, filename: duplicate.filename };
  }

  const { data, error } = await supabase
    .from("media")
    .insert({
      bucket_id: "dinar-media",
      storage_path: values.storagePath,
      original_bucket_id: values.originalBucketId ?? "dinar-media",
      original_storage_path: values.originalStoragePath ?? null,
      filename: values.filename,
      mime_type: values.mimeType,
      file_size: values.bytes.byteLength,
      width: values.width,
      height: values.height,
      alt_text: values.altText,
      description: values.description,
      checksum,
      is_public: true,
      uploaded_by: profileId,
    })
    .select("id")
    .single();

  if (error) {
    const cleanupErrors: string[] = [];
    const { error: publicCleanupError } = await supabase.storage
      .from("dinar-media")
      .remove([values.storagePath]);
    if (publicCleanupError) cleanupErrors.push(publicCleanupError.message);
    if (values.originalStoragePath) {
      const { error: originalCleanupError } = await supabase.storage
        .from(values.originalBucketId ?? "dinar-originals")
        .remove([values.originalStoragePath]);
      if (originalCleanupError) cleanupErrors.push(originalCleanupError.message);
    }
    if (cleanupErrors.length > 0) {
      throw new Error(
        `Could not save media metadata: ${error.message}. Storage cleanup also failed: ${cleanupErrors.join("; ")}`,
      );
    }
    throw new Error(`Could not save media metadata: ${error.message}`);
  }

  const { data: publicUrl } = supabase.storage
    .from("dinar-media")
    .getPublicUrl(values.storagePath);
  return { status: "saved" as const, id: data.id, url: publicUrl.publicUrl };
}

export async function registerUploadedMedia(
  storagePathValue: string,
  filenameValue: string,
  altTextValue: string,
  descriptionValue: string,
) {
  const profile = await requireAdmin();
  const storagePath = z
    .string()
    .regex(/^uploads\/[a-f0-9-]{36}-[a-zA-Z0-9._-]{1,120}$/)
    .parse(storagePathValue);
  const filename = safeFilename(z.string().trim().min(1).max(255).parse(filenameValue));
  const altText = mediaText.parse(altTextValue);
  const description = mediaText.parse(descriptionValue);
  const supabase = await createClient();
  const { data: file, error: downloadError } = await supabase.storage
    .from("dinar-media")
    .download(storagePath);
  if (downloadError) {
    throw new Error(`Uploaded file could not be verified: ${downloadError.message}`);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > maxImageBytes) {
    const { error: cleanupError } = await supabase.storage
      .from("dinar-media")
      .remove([storagePath]);
    if (cleanupError) {
      throw new Error(`Image size is invalid and temporary file cleanup failed: ${cleanupError.message}`);
    }
    throw new Error("Image must be larger than 0 bytes and no larger than 10 MB.");
  }

  const metadata = await sharp(bytes, { limitInputPixels: 100_000_000 }).metadata();
  const mimeType = metadata.format ? rasterMimeByFormat[metadata.format] : undefined;
  if (!mimeType) {
    const { error: cleanupError } = await supabase.storage
      .from("dinar-media")
      .remove([storagePath]);
    if (cleanupError) {
      throw new Error(`Unsupported image format and temporary file cleanup failed: ${cleanupError.message}`);
    }
    throw new Error("Only valid JPEG, PNG, and WebP files are accepted through this upload path.");
  }
  const expectedExtensions: Record<string, string[]> = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
  };
  const extension = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  if (!expectedExtensions[mimeType]?.includes(extension)) {
    const { error: cleanupError } = await supabase.storage
      .from("dinar-media")
      .remove([storagePath]);
    if (cleanupError) {
      throw new Error(`File extension does not match the detected format; cleanup failed: ${cleanupError.message}`);
    }
    throw new Error("File extension does not match the detected image format.");
  }

  const result = await storeMediaRecord(supabase, profile.user_id, {
    storagePath,
    filename,
    mimeType,
    bytes,
    width: metadata.width ?? null,
    height: metadata.height ?? null,
    altText,
    description,
  });
  if (result.status === "duplicate") {
    const { error: cleanupError } = await supabase.storage
      .from("dinar-media")
      .remove([storagePath]);
    if (cleanupError) {
      throw new Error(`Duplicate image detected, but the temporary upload could not be removed: ${cleanupError.message}`);
    }
    return result;
  }

  const { error: logError } = await supabase.from("activity_logs").insert({
    actor_id: profile.user_id,
    action: "media_uploaded",
    entity_type: "media",
    entity_id: result.id,
    details: { filename },
  });
  if (logError) console.error(`Could not log media upload: ${logError.message}`);
  revalidatePath("/admin/media");
  return result;
}

export async function uploadSanitizedSvg(formData: FormData) {
  const profile = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.type !== "image/svg+xml") {
    throw new Error("Select a valid SVG image file.");
  }
  if (file.size === 0 || file.size > maxImageBytes) {
    throw new Error("SVG files must be larger than 0 bytes and no larger than 10 MB.");
  }

  const filename = safeFilename(file.name);
  const originalBytes = new Uint8Array(await file.arrayBuffer());
  const source = new TextDecoder("utf-8", { fatal: true }).decode(originalBytes);
  const { default: DOMPurify } = await import("isomorphic-dompurify");
  const sanitized = DOMPurify.sanitize(source, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ["foreignObject", "script"],
    FORBID_ATTR: ["style"],
  }).trim();
  if (!sanitized.startsWith("<svg")) {
    throw new Error("The SVG could not be safely sanitized.");
  }

  const supabase = await createClient();
  const checksum = sha256(originalBytes);
  const duplicate = await findDuplicateMedia(supabase, checksum);
  if (duplicate) {
    return { status: "duplicate" as const, filename: duplicate.filename };
  }

  const token = randomUUID();
  const storagePath = `uploads/${token}-${filename}`;
  const originalStoragePath = `source/${token}-${filename}`;
  const originalUpload = await supabase.storage
    .from("dinar-originals")
    .upload(originalStoragePath, originalBytes, {
      contentType: "image/svg+xml",
      upsert: false,
    });
  if (originalUpload.error) {
    throw new Error(`Could not preserve the original SVG: ${originalUpload.error.message}`);
  }

  const sanitizedBytes = new TextEncoder().encode(sanitized);
  const publicUpload = await supabase.storage
    .from("dinar-media")
    .upload(storagePath, sanitizedBytes, {
      contentType: "image/svg+xml",
      upsert: false,
      cacheControl: "31536000",
    });
  if (publicUpload.error) {
    await supabase.storage.from("dinar-originals").remove([originalStoragePath]);
    throw new Error(`Could not save sanitized SVG: ${publicUpload.error.message}`);
  }

  let dimensions: { width?: number; height?: number } = {};
  try {
    const metadata = await sharp(sanitizedBytes).metadata();
    dimensions = { width: metadata.width, height: metadata.height };
  } catch {
    await supabase.storage.from("dinar-media").remove([storagePath]);
    await supabase.storage.from("dinar-originals").remove([originalStoragePath]);
    throw new Error("The sanitized SVG has invalid image dimensions or markup.");
  }

  const result = await storeMediaRecord(supabase, profile.user_id, {
    storagePath,
    filename,
    mimeType: "image/svg+xml",
    bytes: originalBytes,
    width: dimensions.width ?? null,
    height: dimensions.height ?? null,
    altText: "",
    description: "",
    originalBucketId: "dinar-originals",
    originalStoragePath,
  });
  if (result.status === "duplicate") {
    await supabase.storage.from("dinar-media").remove([storagePath]);
    await supabase.storage.from("dinar-originals").remove([originalStoragePath]);
    return result;
  }

  const { error } = await supabase.from("activity_logs").insert({
    actor_id: profile.user_id,
    action: "media_uploaded",
    entity_type: "media",
    entity_id: result.id,
    details: { filename, sanitized: true },
  });
  if (error) console.error(`Could not log SVG upload: ${error.message}`);
  revalidatePath("/admin/media");
  return result;
}

export async function updateMediaMetadata(formData: FormData) {
  const profile = await requireAdmin();
  const id = uuid.parse(text(formData, "id"));
  const values = z
    .object({ alt_text: mediaText, description: mediaText })
    .parse({
      alt_text: text(formData, "alt_text"),
      description: text(formData, "description"),
    });
  const supabase = await createClient();
  const { error } = await supabase.from("media").update(values).eq("id", id);
  if (error) throw new Error(`Could not update media details: ${error.message}`);
  await logActivity(supabase, profile.user_id, "media_metadata_updated", "media", id);
  revalidatePath("/admin/media");
}

export async function deleteMedia(formData: FormData) {
  const profile = await requireAdmin();
  const id = uuid.parse(text(formData, "id"));
  const supabase = await createClient();
  const { data: media, error: mediaError } = await supabase
    .from("media")
    .select("*")
    .eq("id", id)
    .single();
  if (mediaError) throw new Error(`Could not load media record: ${mediaError.message}`);

  const { data: usage, error: usageError } = await supabase
    .from("media_usage")
    .select("entity_type, label")
    .eq("image_id", id);
  if (usageError) throw new Error(`Could not check image usage: ${usageError.message}`);
  const [{ data: pages, error: pagesError }, { data: settings, error: settingsError }] = await Promise.all([
    supabase.from("pages").select("path, content, published_content"),
    supabase.from("site_settings").select("setting_key, value"),
  ]);
  if (pagesError || settingsError) {
    throw new Error(`Could not verify all image references: ${pagesError?.message ?? settingsError?.message}`);
  }
  const nestedReferences = [
    ...pages.flatMap((page) => [
      ...findImageReferences(page.content, id, media.storage_path, `${page.path}.content`),
      ...findImageReferences(page.published_content, id, media.storage_path, `${page.path}.published_content`),
    ]),
    ...settings.flatMap((setting) => findImageReferences(setting.value, id, media.storage_path, `settings.${setting.setting_key}`)),
  ];
  if (usage.length > 0 || nestedReferences.length > 0) {
    return {
      status: "in-use" as const,
      usages: [
        ...usage.map((item) => `${item.entity_type}: ${item.label}`),
        ...nestedReferences.map((reference) => `page/settings: ${reference}`),
      ],
    };
  }

  const { error: deleteRowError } = await supabase.from("media").delete().eq("id", id);
  if (deleteRowError) {
    throw new Error(`Media is still referenced or could not be removed: ${deleteRowError.message}`);
  }

  const { error: publicError } = await supabase.storage
    .from(media.bucket_id)
    .remove([media.storage_path]);
  if (publicError) {
    throw new Error(`Media metadata was removed, but the stored image could not be deleted: ${publicError.message}`);
  }
  if (media.original_storage_path) {
    const { error: originalError } = await supabase.storage
      .from(media.original_bucket_id)
      .remove([media.original_storage_path]);
    if (originalError) {
      throw new Error(`Public media was removed, but the original file could not be deleted: ${originalError.message}`);
    }
  }

  await logActivity(supabase, profile.user_id, "media_deleted", "media", id);
  revalidatePath("/admin/media");
  return { status: "deleted" as const };
}

async function protectAdminForm(
  action: (formData: FormData) => Promise<void>,
  formData: FormData,
  path: string,
) {
  try {
    await action(formData);
  } catch (error) {
    if (redirectSignal(error)) throw error;
    console.error(`Admin form action failed for ${path}`, error);
    redirect(`${path}/?error=save`);
  }
}

export async function publishPage(formData: FormData) {
  await protectAdminForm(publishPageImpl, formData, "/admin/pages");
}

export async function unpublishPage(formData: FormData) {
  await protectAdminForm(unpublishPageImpl, formData, "/admin/pages");
}

export async function saveWebsiteSettings(formData: FormData) {
  await protectAdminForm(saveWebsiteSettingsImpl, formData, "/admin/settings");
}

export async function saveTestimonials(formData: FormData) {
  await protectAdminForm(saveTestimonialsImpl, formData, "/admin/testimonials");
}

export async function saveNavigation(formData: FormData) {
  await protectAdminForm(saveNavigationImpl, formData, "/admin/navigation");
}

export async function saveHomepage(formData: FormData) {
  await protectAdminForm(saveHomepageImpl, formData, "/admin/homepage");
}

export async function saveAboutPage(formData: FormData) {
  await protectAdminForm(saveAboutPageImpl, formData, "/admin/about");
}
