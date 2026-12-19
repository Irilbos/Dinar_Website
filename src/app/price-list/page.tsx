import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  catalog,
  catalogCategories,
  transactionLabels,
} from "@/data/catalog";
import { catalogAdditions } from "@/data/catalog-additions";
import { editorialImages } from "@/data/gallery";
import { bundling as fallbackBundling, paketBusana as fallbackPaketBusana, wedding as fallbackWedding } from "@/data/packages";
import {
  makeupCatalog,
  publicWeddingPackage,
} from "@/data/public-listings";
import { jahit as fallbackJahit, payet as fallbackPayet, sewaItem as fallbackSewaItem } from "@/data/pricing";
import { makeupAcara, pengantin, wisuda } from "@/data/services";
import { formatRupiah, priceLabel, startingPriceLabel } from "@/lib/price";
import { pageMetadata } from "@/lib/seo";
import type { PayetValue } from "@/types/content";
import { getPublishedCatalog } from "@/lib/cms/public-catalog";
import { getPublishedPackages, getPublishedPage, getPublishedPricing } from "@/lib/cms/public-content";

const fallbackDescription = "Daftar harga makeup wisuda dan pengantin, jahit kebaya, payet, busana, dan paket wedding Dinar Weddover. Harga akhir serta ketersediaan dikonfirmasi admin.";

export async function generateMetadata() {
  const page = await getPublishedPage("/price-list/");
  return pageMetadata({
    title: page?.title ?? "Price List Makeup, Kebaya & Busana Malang",
    description: page?.subtitle || fallbackDescription,
    path: "/price-list/",
  });
}

type PriceRow = { name: string; price: string; detail?: string };

function payetLabel(value: PayetValue): string | null {
  if (typeof value === "number") return `Mulai ${formatRupiah(value)}`;
  if (value === "tanya") return "Minta Penawaran";
  return null;
}

function asPayetValue(value: unknown, fallback: number | null = null): PayetValue {
  if (typeof value === "number" || value === "tanya") return value;
  return fallback;
}

function PriceTable({ rows }: { rows: PriceRow[] }) {
  return (
    <div className="price-table-wrap">
      <table className="price-table">
        <thead>
          <tr>
            <th scope="col">Layanan</th>
            <th scope="col">Harga</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">
                {row.name}
                {row.detail ? (
                  <span className="price-row__detail">{row.detail}</span>
                ) : null}
              </th>
              <td>{row.price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function payetRows(items: typeof fallbackPayet, type: "minimalis" | "full"): PriceRow[] {
  return items.flatMap((item) => {
    const value = item[type];
    const price = payetLabel(value);
    return price === null ? [] : [{ name: item.nama, price }];
  });
}

export default async function PriceListPage() {
  const [page, cmsCatalog, cmsPrices, packages] = await Promise.all([
    getPublishedPage("/price-list/"),
    getPublishedCatalog(),
    getPublishedPricing(),
    getPublishedPackages(),
  ]);
  const sourceCatalog = cmsCatalog ?? [...catalog, ...catalogAdditions, ...makeupCatalog];
  const maleCatalog = sourceCatalog.filter((item) => item.kategori === "pria");
  const listedCatalog = sourceCatalog.filter((item) => item.kategori !== "pria");
  const cmsMakeup = packages.filter((item) => item.package_type === "makeup");
  const cmsWisuda = cmsMakeup.filter((item) => item.slug.includes("wisuda") && item.slug !== "makeup-website-wisuda");
  const cmsBridal = cmsMakeup.filter((item) => item.slug.includes("pengantin"));
  const weddingAndBundles = packages.length
    ? packages.filter((item) => item.package_type === "wedding" || item.package_type === "bundling").map((item) => ({
        nama: item.name,
        rangkaian: item.description,
        harga: item.price,
        verif: item.price_verified,
        published: item.price_published,
        mulai: item.starting_price,
      }))
    : [publicWeddingPackage, ...fallbackWedding, ...fallbackBundling];
  const wisudaPackages = cmsWisuda.length
    ? cmsWisuda.map((item) => ({
        nama: item.name.replace(/^wisuda\s+/i, ""),
        fasilitas: item.items.map((entry) => entry.label).join(", ") || item.description,
        harga: item.price,
        verif: item.price_verified,
        published: item.price_published,
        mulai: item.starting_price,
      }))
    : wisuda;
  const pengantinPackages = cmsBridal.length
    ? cmsBridal.map((item) => ({
        nama: item.name.replace(/^pengantin\s+/i, ""),
        fasilitas: item.items.map((entry) => entry.label).join(", ") || item.description,
        harga: item.price,
        verif: item.price_verified,
        published: item.price_published,
        mulai: item.starting_price,
      }))
    : pengantin;
  const cmsClothing = packages.filter((item) => item.package_type === "clothing");
  const clothingPackages = cmsClothing.length
    ? cmsClothing.map((item) => ({
        nama: item.name,
        rincian: item.description,
        harga: item.price,
        verif: item.price_verified,
        published: item.price_published,
        mulai: item.starting_price,
      }))
    : fallbackPaketBusana;
  const priceGroup = (category: string) => cmsPrices.filter((item) => item.category === category);
  const sewingPrices = priceGroup("jahit").length
    ? priceGroup("jahit").map((item) => ({ nama: item.name, harga: item.price, verif: item.price_verified, published: item.price_published, mulai: item.starting_price }))
    : fallbackJahit;
  const rentalPrices = priceGroup("sewa").length
    ? priceGroup("sewa").map((item) => ({ nama: item.name, harga: item.price, verif: item.price_verified, published: item.price_published, mulai: item.starting_price }))
    : fallbackSewaItem;
  const payetPrices = priceGroup("payet").length
    ? priceGroup("payet").map((item) => {
        const minimalis = item.details.minimalis;
        const full = item.details.full;
        return {
          nama: item.name,
          minimalis: asPayetValue(minimalis, item.price),
          full: asPayetValue(full),
        };
      })
    : fallbackPayet;
  return (
    <>
      <PageHero
        eyebrow="Price List"
        title={page?.title ? <>{page.title}</> : (
          <>
            Harga layanan Dinar
            <br />
            <em>Weddover.</em>
          </>
        )}
        description={page?.subtitle || "Gunakan daftar ini sebagai titik awal. Jadwal, ketersediaan, dan harga akhir dikonfirmasi admin."}
        image={editorialImages.katalogHero}
      >
        <nav className="price-nav" aria-label="Kategori harga">
          {[
            ["wisuda", "Wisuda"],
            ["pengantin", "Makeup Pengantin"],
            ["acara", "Makeup Acara"],
            ["busana", "Busana"],
            ["catalog", "Katalog"],
            ["jahit", "Jahit & Payet"],
            ["wedding", "Paket Wedding"],
          ].map(([id, label]) => (
            <Link key={id} href={`#${id}`} className="price-nav__link">
              {label}
            </Link>
          ))}
        </nav>
      </PageHero>

      <section className="section section--compact" id="wisuda">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Makeup Wisuda"
              title={<>Tiga pilihan untuk<br /><em>hari kelulusan</em>.</>}
              description="Paket makeup wisuda dengan detail layanan yang tercantum pada data Dinar."
            />
            <ConsultationButton type="makeup" className="text-link section-top__link">
              Cek Jadwal Wisuda <ArrowUpRight size={15} aria-hidden="true" />
            </ConsultationButton>
          </div>
          <PriceTable
            rows={[
              ...wisudaPackages.map((item) => ({
                name: item.nama,
                detail: item.fasilitas,
                price: priceLabel(item),
              })),
            ]}
          />
        </div>
      </section>

      <section className="section section--cream" id="pengantin">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Makeup Pengantin"
              title={<>Riasan pengantin<br /><em>by Owner</em>.</>}
              description="Pilih rias non-paes atau paes. Ketersediaan jadwal mengikuti tanggal dan rangkaian acaramu."
            />
            <ConsultationButton type="pengantin" className="text-link section-top__link">
              Cek Jadwal Pengantin <ArrowUpRight size={15} aria-hidden="true" />
            </ConsultationButton>
          </div>
          <PriceTable
            rows={pengantinPackages.map((item) => ({
              name: `${item.nama} by Owner`,
              detail: item.fasilitas,
              price: priceLabel(item),
            }))}
          />
        </div>
      </section>

      <section className="section" id="acara">
        <div className="container price-columns">
          <div>
            <SectionHeading
              eyebrow="Makeup Acara"
              title={<>Riasan untuk<br /><em>kebutuhan khusus</em>.</>}
              description="Layanan berikut tersedia dengan penawaran berdasarkan jumlah orang, lokasi, dan jam siap."
            />
            <PriceTable
              rows={makeupAcara.map((name) => ({
                name,
                price: "Minta Penawaran",
              }))}
            />
            <ConsultationButton type="makeup" className="text-link">
              Minta Penawaran Makeup <ArrowUpRight size={15} aria-hidden="true" />
            </ConsultationButton>
          </div>
          <div className="price-panel price-class-panel">
            <p className="eyebrow">Kelas Privat</p>
            <h3>Kelas & Kursus</h3>
            <p>
              Kelas tersedia untuk makeup diri sendiri, makeup wisuda, makeup
              pengantin, dan perancang busana pemula.
            </p>
            <ConsultationButton type="kelas" className="button button--outline">
              Tanya Jadwal & Biaya
            </ConsultationButton>
          </div>
        </div>
      </section>

      <section className="section section--cream" id="busana">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Sewa & Busana"
              title={<>Koleksi, paket, dan<br /><em>sewa per item</em>.</>}
              description="Harga paket dan katalog yang tercantum di website ditampilkan sebagai acuan; stok, ukuran, dan harga akhir dikonfirmasi admin."
            />
            <Link href="/katalog" className="text-link section-top__link">
              Lihat katalog <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <h3 className="price-section-title">Busana Pria</h3>
          <PriceTable
            rows={maleCatalog.map((item) => ({
              name: `${item.kode} · ${item.nama}`,
              detail: item.kelengkapan,
              price: priceLabel(item, "Cek Harga & Ketersediaan"),
            }))}
          />
          <h3 className="price-section-title">Paket Busana</h3>
          <PriceTable
            rows={clothingPackages.map((item) => ({
              name: item.nama,
              detail: item.rincian,
              price: priceLabel(item, "Minta Penawaran"),
            }))}
          />
          <h3 className="price-section-title" id="catalog">
            Katalog Busana &amp; Riasan
          </h3>
          <PriceTable
            rows={listedCatalog.map((item) => ({
              name: `${item.kode} · ${item.nama}`,
              detail: [
                catalogCategories[item.kategori],
                transactionLabels[item.transaksi],
                item.rating ? `Rating ${item.rating}/5` : null,
                item.kelengkapan,
              ]
                .filter(Boolean)
                .join(" · "),
              price: priceLabel(item),
            }))}
          />
          <div className="price-columns price-columns--lower">
            <div className="price-panel">
              <h3>Sewa per Item</h3>
              <PriceTable
                rows={rentalPrices.map((item) => ({
                  name: item.nama,
                  price: priceLabel(item),
                }))}
              />
            </div>
            <div className="price-panel">
              <h3>Info Sewa & Fitting</h3>
              <p>
                Ukuran, kelengkapan, jadwal fitting, dan durasi sewa
                dikonfirmasi sesuai kondisi koleksi.
              </p>
              <Link
                href="/layanan/kebaya-busana#istilah"
                className="button button--outline"
              >
                Baca istilah busana
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="jahit">
        <div className="container">
          <SectionHeading
            eyebrow="Jahit & Payet"
            title={<>Jasa jahit dan<br /><em>detail payet</em>.</>}
            description="Harga jahit dimulai dari daftar berikut. Harga akhir mengikuti model dan tingkat kesulitan."
          />
          <div className="price-columns">
            <div className="price-panel">
              <h3>Jasa Jahit</h3>
              <PriceTable
                rows={sewingPrices.map((item) => ({
                  name: item.nama,
                  price: startingPriceLabel(
                    { ...item, mulai: true },
                    "Cek Harga Sesuai Model",
                  ),
                }))}
              />
              <ConsultationButton type="jahit" className="text-link">
                Konsultasikan jahit <ArrowUpRight size={15} aria-hidden="true" />
              </ConsultationButton>
            </div>
            <div className="price-panel price-payet">
              <h3>Jasa Payet</h3>
              <div>
                <h4>Payet Minimalis</h4>
                <PriceTable rows={payetRows(payetPrices, "minimalis")} />
              </div>
              <div>
                <h4>Full Payet</h4>
                <PriceTable rows={payetRows(payetPrices, "full")} />
              </div>
              <p className="section-note">
                Bahan payet termasuk dalam tarif. Pengerjaan ekspres dan kain
                yang sudah berpayet dapat dikenakan biaya tambahan.
              </p>
            </div>
          </div>
          <div className="sewing-info-note">
            DP 50% saat pengukuran dan desain dikonfirmasi. Jahit minimal dua
            minggu; payet minimal tiga minggu, menyesuaikan antrean dan luas
            pengerjaan. Pelunasan saat fitting pertama, atau saat final fitting
            untuk pesanan wedding.
          </div>
        </div>
      </section>

      <section className="section section--forest" id="wedding">
        <div className="container">
          <div className="section-top section-top--light">
            <SectionHeading
              eyebrow="Paket Wedding"
              title={<>Rias, busana, dan<br /><em>rangkaian acara</em>.</>}
              description="Cakupan akhir dan ketersediaan dikonfirmasi admin sesuai kebutuhan acaramu."
              tone="light"
            />
            <ConsultationButton type="wedding" className="text-link text-link--light">
              Konsultasi Wedding <ArrowUpRight size={15} aria-hidden="true" />
            </ConsultationButton>
          </div>
          <PriceTable
            rows={weddingAndBundles.map((item) => ({
              name: item.nama,
              detail: item.rangkaian,
              price: priceLabel(item, "Minta Penawaran"),
            }))}
          />
          <p className="section-note section-note--light">Paket Wedding lama Rp9.000.000 masih perlu dikonfirmasi sebelum ditawarkan untuk pemesanan.</p>
        </div>
      </section>

      <section className="section">
        <div className="container price-footnote">
          <p className="eyebrow">Harga & Ketersediaan</p>
          <h2>Butuh rincian sesuai tanggal acara?</h2>
          <p>
            Hubungi admin dengan nama paket atau kode koleksi untuk mengecek
            jadwal, ukuran, stok, dan penawaran.
          </p>
          <ConsultationButton type="busana" className="button button--solid">
            Tanya Harga Busana <ArrowUpRight size={16} aria-hidden="true" />
          </ConsultationButton>
        </div>
      </section>
    </>
  );
}
