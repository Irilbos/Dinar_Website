import { ArrowUpRight } from "lucide-react";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { editorialImages } from "@/data/gallery";
import { catalog, catalogPhotoFallbacks } from "@/data/catalog";
import { catalogAdditions } from "@/data/catalog-additions";
import { makeupCatalog } from "@/data/public-listings";
import { getPublishedCatalog } from "@/lib/cms/public-catalog";
import type { CatalogItem } from "@/types/content";
import { pageMetadata } from "@/lib/seo";
import { getPublishedPage } from "@/lib/cms/public-content";

const fallbackDescription = "Jelajahi katalog busana pengantin, ready-to-wear, dan makeup Dinar Weddover dengan harga serta rating yang tercantum. Cek ketersediaan melalui WhatsApp.";

export async function generateMetadata() {
  const page = await getPublishedPage("/katalog/");
  return pageMetadata({
    title: page?.title ?? "Katalog Busana & Makeup Pengantin Malang",
    description: page?.subtitle || fallbackDescription,
    path: "/katalog/",
  });
}

export default async function CatalogPage() {
  const [publishedCatalog, page] = await Promise.all([getPublishedCatalog(), getPublishedPage("/katalog/")]);
  const localCatalog: CatalogItem[] = [...catalog, ...catalogAdditions, ...makeupCatalog]
    .map((item) => ({
      ...item,
      foto: item.foto || catalogPhotoFallbacks[item.kode] || "",
    }));

  return (
    <>
      <PageHero
        eyebrow="Katalog Dinar"
        title={page?.title ? <>{page.title}</> : <>Koleksi untuk momen<br /><em>yang kamu rayakan.</em></>}
        description={page?.subtitle || "Temukan busana pengantin, ready-to-wear, busana keluarga, dan katalog makeup pengantin."}
        image={editorialImages.katalogHero}
      >
        <a href="#katalog" className="button button--solid">
          Jelajahi Koleksi <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </PageHero>
      <section className="section">
        <div className="container">
          <div className="section-top">
            <div>
              <p className="eyebrow">Koleksi Dinar Weddover</p>
              <h2 className="section-title">Pilih, simpan kodenya, lalu tanyakan.</h2>
              <p className="section-description">
                Harga dan rating yang tercantum di katalog Dinar ditampilkan apa adanya. Untuk koleksi tanpa foto produk khusus, ditampilkan foto referensi Dinar.
              </p>
            </div>
          </div>
          <CatalogBrowser items={publishedCatalog ?? localCatalog} />
        </div>
      </section>
      <section className="section section--cream">
        <div className="container notice-panel">
          <Reveal>
            <p className="eyebrow">Informasi Koleksi</p>
            <h2>Stok dan ukuran dikonfirmasi langsung.</h2>
            <p>
              Ketersediaan dapat berubah mengikuti jadwal sewa dan pengerjaan. Cantumkan kode koleksi saat menghubungi admin agar pengecekan lebih cepat.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
