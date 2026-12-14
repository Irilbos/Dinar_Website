import type {
  CatalogItem,
  PayetValue,
  PriceFields,
} from "@/types/content";

export function formatRupiah(value: number): string {
  return `Rp${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function isLive(item: { tayang?: boolean }): boolean {
  return item.tayang !== false;
}

export function isPriceShown(
  item: PriceFields,
): item is PriceFields & { harga: number } {
  return (
    (item.verif === true || item.published === true) &&
    typeof item.harga === "number"
  );
}

export function priceLabel(
  item: PriceFields,
  ask = "Cek Harga",
): string {
  if (!isPriceShown(item)) return ask;
  return `${item.mulai ? "Mulai " : ""}${formatRupiah(item.harga)}`;
}

export function startingPriceLabel(
  item: PriceFields,
  ask = "Cek Harga",
): string {
  if (!isPriceShown(item)) return ask;
  return `Mulai ${formatRupiah(item.harga)}`;
}

export function catalogPriceLabel(item: CatalogItem): string {
  return priceLabel(
    item,
    item.kategori === "pria"
      ? "Cek Harga & Ketersediaan"
      : "Cek Harga",
  );
}

export function payetLabel(value: PayetValue): string | null {
  if (typeof value === "number") return `Mulai ${formatRupiah(value)}`;
  if (value === "tanya") return "Minta Penawaran";
  return null;
}
