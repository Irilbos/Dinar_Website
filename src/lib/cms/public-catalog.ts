import { unstable_cache } from "next/cache";
import {
  catalogCategories,
  catalogPhotoFallbacks,
} from "@/data/catalog";
import type {
  CatalogCategory,
  CatalogItem,
  CatalogTransaction,
} from "@/types/content";
import { createPublicClient } from "@/lib/supabase/public-client";

const transactions = new Set<CatalogTransaction>([
  "sewa",
  "sewabaru",
  "beli",
  "custom",
  "order",
]);

function isCatalogCategory(value: string): value is CatalogCategory {
  return value in catalogCategories;
}

const readPublishedCatalog = unstable_cache(
  async (): Promise<CatalogItem[] | null> => {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    console.error(
      "Supabase public content is not configured; preserving local catalog content.",
    );
    return null;
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("published_catalog_items")
    .select(
      "code, name, category_slug, transaction_type, price, price_verified, price_published, starting_price, rating, description, details, image_path",
    )
    .order("display_order", { ascending: true });

  if (error) {
    console.error(
      `Could not load published catalog from Supabase; preserving local catalog content: ${error.message}`,
    );
    return null;
  }

  const items: CatalogItem[] = [];
  for (const row of data) {
    if (
      !isCatalogCategory(row.category_slug) ||
      !transactions.has(row.transaction_type as CatalogTransaction)
    ) {
      console.error(`Skipped catalog record ${row.code}: unsupported category or transaction type.`);
      continue;
    }

    items.push({
      kode: row.code,
      nama: row.name,
      kategori: row.category_slug,
      transaksi: row.transaction_type as CatalogTransaction,
      harga: row.price,
      verif: row.price_verified,
      published: row.price_published,
      mulai: row.starting_price,
      rating: row.rating ?? undefined,
      foto: row.image_path || catalogPhotoFallbacks[row.code] || "",
      kelengkapan: row.description,
    });
  }

  return items;
  },
  ["published-catalog-v1"],
  { revalidate: 300, tags: ["cms-catalog"] },
);

export function getPublishedCatalog(): Promise<CatalogItem[] | null> {
  return readPublishedCatalog();
}
