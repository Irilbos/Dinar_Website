import { ArrowUpRight } from "lucide-react";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { editorialImages } from "@/data/gallery";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Katalog Kebaya & Busana Pengantin Malang",
  description:
    "Jelajahi katalog busana pengantin, kebaya wisuda, ready-to-wear, dan busana pria Dinar Weddover. Cek ketersediaan melalui WhatsApp.",
  path: "/katalog/",
});

export default function CatalogPage() {
  return (
    <>
      <PageHero
        eyebrow="Katalog Dinar"
        title={<>Koleksi untuk momen<br /><em>yang kamu rayakan.</em></>}
        description="Temukan busana pengantin, kebaya wisuda, ready-to-wear, dan busana keluarga. Setiap koleksi dapat ditanyakan ketersediaannya sebelum berkunjung."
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
                Harga yang belum terverifikasi ditampilkan sebagai penawaran. Foto yang belum tersedia tidak akan diganti dengan gambar rekaan.
              </p>
            </div>
          </div>
          <CatalogBrowser />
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
