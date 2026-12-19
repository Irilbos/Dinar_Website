import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public-client";

export type PublishedPage = {
  id: string;
  path: string;
  title: string;
  subtitle: string;
  content: Record<string, unknown>;
  published_at: string | null;
};

export type PublishedService = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number | null;
  price_verified: boolean;
  image_path: string;
  cta_label: string;
  cta_href: string;
  display_order: number;
};

export type PublishedPackageItem = {
  label: string;
  description: string;
  is_optional: boolean;
  display_order: number;
};

export type PublishedPackage = {
  id: string;
  slug: string;
  package_type: "wedding" | "bundling" | "clothing" | "makeup";
  name: string;
  description: string;
  price: number | null;
  price_verified: boolean;
  price_published: boolean;
  starting_price: boolean;
  image_id: string | null;
  image_path: string;
  show_on_homepage: boolean;
  display_order: number;
  items: PublishedPackageItem[];
};

export type PublishedPricingItem = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number | null;
  price_verified: boolean;
  price_published: boolean;
  starting_price: boolean;
  unit: string;
  details: Record<string, unknown>;
  display_order: number;
};

const readPage = unstable_cache(
  async (path: string): Promise<PublishedPage | null> => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return null;
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("published_pages")
      .select("id, path, title, subtitle, content, published_at")
      .eq("path", path)
      .maybeSingle();
    if (error) {
      console.error(`Could not load published page ${path}: ${error.message}`);
      return null;
    }
    if (!data) return null;
    return {
      ...data,
      content: data.content && typeof data.content === "object"
        ? data.content as Record<string, unknown>
        : {},
    };
  },
  ["published-cms-page-v1"],
  { revalidate: 300, tags: ["cms-pages"] },
);

const readServices = unstable_cache(
  async (): Promise<PublishedService[]> => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("published_services")
      .select("id, slug, name, description, price, price_verified, image_path, cta_label, cta_href, display_order")
      .order("display_order", { ascending: true });
    if (error) {
      console.error(`Could not load published services: ${error.message}`);
      return [];
    }
    return data;
  },
  ["published-cms-services-v1"],
  { revalidate: 300, tags: ["cms-services"] },
);

const readPackages = unstable_cache(
  async (): Promise<PublishedPackage[]> => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("published_cms_packages")
      .select("id, slug, package_type, name, description, price, price_verified, price_published, starting_price, image_id, image_path, show_on_homepage, display_order")
      .order("display_order", { ascending: true });
    if (error) {
      console.error(`Could not load published packages: ${error.message}`);
      return [];
    }
    if (data.length === 0) return [];

    const { data: itemData, error: itemError } = await supabase
      .from("published_package_items")
      .select("package_id, label, description, is_optional, display_order")
      .in("package_id", data.map((item) => item.id))
      .order("display_order", { ascending: true });
    if (itemError) {
      console.error(`Could not load package inclusions: ${itemError.message}`);
      return [];
    }
    const itemsByPackage = new Map<string, PublishedPackageItem[]>();
    for (const item of itemData) {
      const list = itemsByPackage.get(item.package_id) ?? [];
      list.push({
        label: item.label,
        description: item.description,
        is_optional: item.is_optional,
        display_order: item.display_order,
      });
      itemsByPackage.set(item.package_id, list);
    }
    return data.map((item) => ({ ...item, items: itemsByPackage.get(item.id) ?? [] }));
  },
  ["published-cms-packages-v1"],
  { revalidate: 300, tags: ["cms-packages"] },
);

const readPricing = unstable_cache(
  async (): Promise<PublishedPricingItem[]> => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("published_cms_pricing")
      .select("id, category, name, description, price, price_verified, price_published, starting_price, unit, details, display_order")
      .order("display_order", { ascending: true });
    if (error) {
      console.error(`Could not load published prices: ${error.message}`);
      return [];
    }
    return data.map((item) => ({
      ...item,
      details: item.details && typeof item.details === "object"
        ? item.details as Record<string, unknown>
        : {},
    }));
  },
  ["published-cms-pricing-v1"],
  { revalidate: 300, tags: ["cms-pricing"] },
);

export function getPublishedPage(path: string) {
  const normalized = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}/`;
  return readPage(normalized);
}

export function getPublishedServices() {
  return readServices();
}

export function getPublishedPackages() {
  return readPackages();
}

export function getPublishedPricing() {
  return readPricing();
}
