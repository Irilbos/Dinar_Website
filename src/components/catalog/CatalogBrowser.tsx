"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ArrowUpRight, Search, Star, X } from "lucide-react";
import {
  catalog,
  catalogCategories,
  catalogPhotoFallbacks,
  transactionLabels,
} from "@/data/catalog";
import { catalogAdditions } from "@/data/catalog-additions";
import { makeupCatalog } from "@/data/public-listings";
import { looks } from "@/data/gallery";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { Photo } from "@/components/ui/Photo";
import { formatRupiah, priceLabel } from "@/lib/price";
import type { CatalogCategory, CatalogItem } from "@/types/content";

const categories: { id: CatalogCategory | "all"; label: string }[] = [
  { id: "all", label: "Semua koleksi" },
  ...Object.entries(catalogCategories).map(([id, label]) => ({
    id: id as CatalogCategory,
    label,
  })),
];

const hiddenCatalogCodes = new Set(["KW-01", "BH-01", "BW-01"]);
const allCatalogItems = [...catalog, ...catalogAdditions, ...makeupCatalog].filter(
  (item) => !hiddenCatalogCodes.has(item.kode),
);

type CatalogView = CatalogCategory | "all" | "makeup-gallery";
type CatalogSort = "category" | "name" | "price-asc" | "price-desc";

function isCatalogSort(value: string): value is CatalogSort {
  return (
    value === "category" ||
    value === "name" ||
    value === "price-asc" ||
    value === "price-desc"
  );
}

function isCategory(value: string): value is CatalogCategory {
  return value in catalogCategories;
}

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getHash() {
  return window.location.hash;
}

function categoryFromHash(hashValue: string): CatalogView {
  const hash = decodeURIComponent(hashValue.slice(1));
  if (hash === "makeup") return "makeup-gallery";
  if (hash === "makeup-products") return "makeup";
  if (isCategory(hash)) return hash;
  return "all";
}

function ProductRating({ value }: { value: number }) {
  return (
    <span className="catalog-rating" aria-label={`Rating ${value} dari 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={11}
          fill={index < value ? "currentColor" : "none"}
          aria-hidden="true"
        />
      ))}
      <span>{value}/5</span>
    </span>
  );
}

function catalogPhoto(item: CatalogItem): string | null {
  const filename = item.foto || catalogPhotoFallbacks[item.kode];
  return filename ? `/images/${filename}` : null;
}

function catalogPhotoAlt(item: CatalogItem): string {
  return item.foto
    ? `${item.nama}, koleksi Dinar Weddover`
    : `Foto referensi Dinar Weddover untuk ${item.nama}`;
}

export function CatalogBrowser() {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<CatalogSort>("category");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const hashValue = useSyncExternalStore(subscribeToHash, getHash, () => "");
  const hash = decodeURIComponent(hashValue.slice(1));
  const selected =
    allCatalogItems.find(
      (item) => item.kode.toLowerCase() === hash.toLowerCase(),
    ) ?? null;
  const category = selected?.kategori ?? categoryFromHash(hashValue);
  const selectedImage = selected ? catalogPhoto(selected) : null;
  const selectedImageAlt = selected
    ? catalogPhotoAlt(selected)
    : "Foto koleksi Dinar Weddover";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    if (!selected && dialog.open) dialog.close();
  }, [selected]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("id");
    const items = allCatalogItems.filter((item) => {
      const inCategory =
        category === "all" ||
        (category !== "makeup-gallery" && item.kategori === category);
      const matches =
        !normalized ||
        `${item.kode} ${item.nama} ${catalogCategories[item.kategori]}`
          .toLocaleLowerCase("id")
          .includes(normalized);
      return inCategory && matches;
    });
    const categoryOrder = Object.keys(catalogCategories);
    const categoryIndex = (item: CatalogItem) =>
      categoryOrder.indexOf(item.kategori);
    const verifiedPrice = (item: CatalogItem) =>
      item.verif && typeof item.harga === "number" ? item.harga : null;
    const codeOrder = (left: CatalogItem, right: CatalogItem) =>
      left.kode.localeCompare(right.kode, "id", {
        numeric: true,
        sensitivity: "base",
      });

    return items.sort((left, right) => {
      if (sortBy === "name") {
        return (
          left.nama.localeCompare(right.nama, "id", {
            sensitivity: "base",
          }) || codeOrder(left, right)
        );
      }

      if (sortBy === "price-asc" || sortBy === "price-desc") {
        const leftPrice = verifiedPrice(left);
        const rightPrice = verifiedPrice(right);
        if (leftPrice === null && rightPrice !== null) return 1;
        if (leftPrice !== null && rightPrice === null) return -1;
        if (leftPrice !== null && rightPrice !== null && leftPrice !== rightPrice) {
          return sortBy === "price-asc"
            ? leftPrice - rightPrice
            : rightPrice - leftPrice;
        }
      }

      return (
        categoryIndex(left) - categoryIndex(right) || codeOrder(left, right)
      );
    });
  }, [category, query, sortBy]);

  function chooseCategory(value: CatalogCategory | "all") {
    const hash =
      value === "all"
        ? "katalog"
        : value === "makeup"
          ? "makeup-products"
          : value;
    window.history.replaceState(null, "", `#${hash}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  function openItem(item: CatalogItem) {
    window.history.replaceState(null, "", `#${item.kode}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  function closeItem() {
    window.history.replaceState(null, "", "#katalog");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  return (
    <>
      <div className="catalog-controls" id="katalog">
        <div className="catalog-filters" aria-label="Filter kategori katalog">
          {categories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`filter-chip${category === item.id ? " is-active" : ""}`}
              aria-pressed={category === item.id}
              onClick={() =>
                chooseCategory(item.id === "all" ? "all" : item.id)
              }
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className={`filter-chip${category === "makeup-gallery" ? " is-active" : ""}`}
            aria-pressed={category === "makeup-gallery"}
            onClick={() => {
              window.history.replaceState(null, "", "#makeup");
              window.dispatchEvent(new HashChangeEvent("hashchange"));
            }}
          >
            Galeri Makeup
          </button>
        </div>
        <div className="catalog-controls__tools">
          <label className="catalog-sort">
            <span>Urutkan</span>
            <select
              value={sortBy}
              onChange={(event) => {
                if (isCatalogSort(event.currentTarget.value)) {
                  setSortBy(event.currentTarget.value);
                }
              }}
            >
              <option value="category">Kategori &amp; kode</option>
              <option value="name">Nama (A-Z)</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
            </select>
          </label>
          <label className="catalog-search">
            <Search size={17} aria-hidden="true" />
            <span className="visually-hidden">Cari koleksi</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama atau kode"
            />
          </label>
        </div>
      </div>

      {category === "makeup-gallery" ? (
        <div className="catalog-grid catalog-grid--gallery">
          {looks.map((look, index) => (
            <article className="catalog-card" key={look.nama}>
              <Photo
                src={`/images/${look.foto[0]}`}
                alt={`${look.nama}, galeri makeup Dinar Weddover`}
                ratio={index % 2 === 0 ? "4 / 5" : "3 / 4"}
                sizes="(min-width: 1024px) 25vw, 50vw"
              />
              <div className="catalog-card__caption">
                <h3>{look.nama}</h3>
                <span>Galeri Makeup</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <>
          <p className="catalog-result" aria-live="polite">
            {filtered.length} koleksi
          </p>
          <div className="catalog-grid">
            {filtered.map((item, index) => {
              const image = catalogPhoto(item);
              return (
                <article className="catalog-card" key={item.kode} id={item.kode}>
                  <button
                    type="button"
                    className="catalog-card__open"
                    onClick={() => openItem(item)}
                    aria-label={`Lihat detail ${item.kode}, ${item.nama}`}
                  >
                    <Photo
                      src={image}
                      alt={catalogPhotoAlt(item)}
                      ratio={index % 3 === 1 ? "3 / 4" : "4 / 5"}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                    />
                    <span className="catalog-card__expand">
                      Detail <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </button>
                  <div className="catalog-card__caption">
                    <div>
                      <span className="catalog-card__code">{item.kode}</span>
                      <h3>{item.nama}</h3>
                      {item.rating ? <ProductRating value={item.rating} /> : null}
                    </div>
                    <p className="catalog-card__price">{priceLabel(item)}</p>
                  </div>
                </article>
              );
            })}
          </div>
          {filtered.length === 0 ? (
            <p className="catalog-empty">Tidak ada koleksi yang cocok dengan pencarianmu.</p>
          ) : null}
        </>
      )}

      <dialog
        ref={dialogRef}
        className="catalog-dialog"
        aria-labelledby="catalog-dialog-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeItem();
          }
        }}
        onClose={() => {
          if (selected) {
            window.history.replaceState(null, "", "#katalog");
            window.dispatchEvent(new HashChangeEvent("hashchange"));
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeItem();
        }}
      >
        {selected ? (
          <div className="catalog-dialog__layout">
            <button
              type="button"
              className="catalog-dialog__close"
              aria-label="Tutup detail koleksi"
              onClick={closeItem}
            >
              <X size={20} aria-hidden="true" />
            </button>
            <div className="catalog-dialog__media">
              <Photo
                src={selectedImage}
                alt={selectedImageAlt}
                ratio="4 / 5"
                sizes="(min-width: 800px) 45vw, 90vw"
              />
            </div>
            <div className="catalog-dialog__copy">
              <p className="eyebrow">{selected.kode} · {catalogCategories[selected.kategori]}</p>
              <h2 id="catalog-dialog-title">{selected.nama}</h2>
              <p className="catalog-dialog__transaction">
                {transactionLabels[selected.transaksi]}
              </p>
              {selected.rating ? (
                <ProductRating value={selected.rating} />
              ) : null}
              <p className="catalog-dialog__price">{priceLabel(selected)}</p>
              {selected.kelengkapan ? <p>{selected.kelengkapan}</p> : null}
              {selected.ukuran ? <p>Ukuran: {selected.ukuran}</p> : null}
              {selected.harga && selected.verif ? (
                <p className="catalog-dialog__verified">
                  Harga tertera: {formatRupiah(selected.harga)}
                </p>
              ) : selected.harga && selected.published ? (
                <p className="catalog-dialog__note">
                  Harga tercantum di katalog Dinar; jadwal dan ketersediaan
                  dikonfirmasi admin.
                </p>
              ) : (
                <p className="catalog-dialog__note">
                  Harga dan ketersediaan dikonfirmasi admin.
                </p>
              )}
              <ConsultationButton
                type={selected.kategori === "makeup" ? "makeup" : "busana"}
                prefill={
                  selected.kategori === "makeup"
                    ? { pilih: selected.nama }
                    : { kode: selected.kode }
                }
                className="button button--solid"
              >
                Tanyakan koleksi ini
                <ArrowUpRight size={16} aria-hidden="true" />
              </ConsultationButton>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
