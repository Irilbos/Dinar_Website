import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { editorialImages } from "@/data/gallery";
import { bonusWedding, bundling as fallbackBundling, wedding as fallbackWedding, woServices } from "@/data/packages";
import { publicWeddingPackage } from "@/data/public-listings";
import { formatRupiah, priceLabel } from "@/lib/price";
import { pageMetadata } from "@/lib/seo";
import { getPublishedPage, getPublishedPackages, type PublishedPackage } from "@/lib/cms/public-content";

const fallbackDescription = "Bandingkan paket makeup dan busana pengantin, dokumentasi, tenda, serta dekorasi dari Dinar Weddover Malang.";

export async function generateMetadata() {
  const page = await getPublishedPage("/paket-wedding/");
  return pageMetadata({
    title: page?.title ?? "Paket Wedding Malang – Dinar Weddover",
    description: page?.subtitle || fallbackDescription,
    path: "/paket-wedding/",
  });
}

function packageItems(item: PublishedPackage) {
  return item.items.map((entry) => entry.label);
}

export default async function WeddingPage() {
  const [cmsPage, cmsPackages] = await Promise.all([
    getPublishedPage("/paket-wedding/"),
    getPublishedPackages(),
  ]);
  const publishedWedding = cmsPackages.filter((item) => item.package_type === "wedding");
  const websiteWedding = publishedWedding.find((item) => item.slug === "wedding-website-wedding");
  const byOwner = publishedWedding.filter((item) => item.slug !== "wedding-website-wedding");
  const wedding = byOwner.length ? byOwner.map((item) => ({
    id: item.slug,
    nama: item.name,
    harga: item.price,
    verif: item.price_verified,
    published: item.price_published,
    mulai: item.starting_price,
    rangkaian: item.description,
    fasilitas: packageItems(item),
  })) : fallbackWedding;
  const cmsBundles = cmsPackages.filter((item) => item.package_type === "bundling");
  const bundling = cmsBundles.length ? cmsBundles.map((item) => ({
    id: item.slug,
    nama: item.name,
    harga: item.price,
    verif: item.price_verified,
    published: item.price_published,
    mulai: item.starting_price,
    rangkaian: item.description,
    rincian: item.items.map((entry) => [entry.label, entry.description] as [string, string]),
    catatan: item.items.filter((entry) => entry.is_optional).map((entry) => entry.label).join(" · "),
  })) : fallbackBundling;
  const websitePackage = websiteWedding ? {
    ...publicWeddingPackage,
    nama: websiteWedding.name,
    harga: websiteWedding.price,
    verif: websiteWedding.price_verified,
    published: websiteWedding.price_published,
    mulai: websiteWedding.starting_price,
    rangkaian: websiteWedding.description,
    fasilitas: packageItems(websiteWedding),
  } : publicWeddingPackage;
  const pageTitle = cmsPage?.title;
  const pageDescription = cmsPage?.subtitle;
  return (
    <>
      <PageHero
        eyebrow="Paket Wedding"
        title={pageTitle ? <>{pageTitle}</> : <>Satu hari istimewa,<br /><em>disiapkan bersama.</em></>}
        description={pageDescription || "Mulai dari makeup dan busana hingga dokumentasi, tenda, serta dekorasi. Ceritakan kebutuhanmu untuk mendapat rincian penawaran yang sesuai."}
        image={editorialImages.weddingHero}
      >
        <ConsultationButton type="wedding" className="button button--solid">
          Susun Paket Wedding <ArrowUpRight size={16} aria-hidden="true" />
        </ConsultationButton>
        <ConsultationButton type="wedding" className="button button--outline">Tanya Admin</ConsultationButton>
      </PageHero>

      <section
        className="section section--cream"
        id="paket-wedding-website"
      >
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Paket Wedding"
              title={
                <>
                  Akad dan resepsi
                  <br />
                  dalam satu <em>rangkaian</em>.
                </>
              }
              description="Paket lama ini tercatat pada daftar Dinar. Status dan ketersediaannya perlu dikonfirmasi sebelum pemesanan."
            />
          </div>
          <div className="public-wedding-package">
            <div className="public-wedding-package__summary">
              <p className="eyebrow">{websitePackage.nama}</p>
              <h3>{websitePackage.rangkaian}</h3>
              <p className="public-wedding-package__price">
                {priceLabel(websitePackage)}
              </p>
              <p className="public-wedding-package__note">
                Paket lama Rp9.000.000. Admin perlu mengonfirmasi status, harga,
                dan rincian sebelum pemesanan.
              </p>
              <ConsultationButton
                type="wedding"
                prefill={{ pilih: "Konfirmasi status Paket Wedding lama Rp9.000.000" }}
                className="button button--solid"
              >
                Konfirmasi status paket
                <ArrowUpRight size={16} aria-hidden="true" />
              </ConsultationButton>
            </div>
            <ul className="public-wedding-package__list">
              {websitePackage.fasilitas.map((facility) => (
                <li key={facility}>
                  <Check size={15} aria-hidden="true" />
                  {facility}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--forest" id="by-owner">
        <div className="container">
          <SectionHeading eyebrow="Paket Makeup & Busana" title={<>Pilih rangkaian<br />yang paling <em>dekat</em>.</>} description="Paket wedding by Owner untuk akad atau resepsi, dengan cakupan yang dijelaskan sebelum pemesanan." tone="light" />
          <div className="wedding-preview wedding-preview--full">
            {wedding.map((item, index) => (
              <Reveal as="article" key={item.id} className="wedding-preview__card" delay={index * 70}>
                <div className="wedding-preview__head">
                  <p className="wedding-preview__kicker">Paket {item.nama}</p>
                  <h3>{item.rangkaian}</h3>
                  <p className="wedding-preview__price">{priceLabel(item)}</p>
                  <p className="wedding-preview__verified">{item.harga ? formatRupiah(item.harga) : ""} · by Owner</p>
                </div>
                <ul>{item.fasilitas.map((facility) => <li key={facility}><Check size={15} aria-hidden="true" />{facility}</li>)}</ul>
                <ConsultationButton type="wedding" prefill={{ pilih: `Paket ${item.nama}` }} className="wedding-preview__cta">
                  Tanya Paket {item.nama} <ArrowRight size={15} aria-hidden="true" />
                </ConsultationButton>
              </Reveal>
            ))}
          </div>
          <p className="section-note section-note--light">{bonusWedding}</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="section-top">
            <SectionHeading eyebrow="Bundling Wedding" title={<>Rias, busana, dan<br /><em>lebih banyak kebutuhan</em>.</>} description="Dokumentasi serta perlengkapan acara dapat dirangkai dalam satu penawaran." />
          </div>
          <div className="bundle-grid">
            {bundling.map((item, index) => (
              <Reveal as="article" key={item.id} className="bundle-card" delay={index * 80}>
                <p className="eyebrow">Bundling {item.nama}</p>
                <h3>{item.rangkaian}</h3>
                <p className="bundle-card__price">{priceLabel(item)}</p>
                {item.harga && item.verif ? <p className="bundle-card__verified">{formatRupiah(item.harga)}</p> : null}
                <div className="bundle-card__details">
                  {item.rincian.map(([label, detail]) => <div key={label}><h4>{label}</h4><p>{detail}</p></div>)}
                </div>
                {item.catatan ? <p className="section-note">{item.catatan}</p> : null}
                <ConsultationButton type="wedding" prefill={{ pilih: `Paket ${item.nama}` }} className="button button--solid">
                  Minta Rincian Penawaran <ArrowUpRight size={16} aria-hidden="true" />
                </ConsultationButton>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Wedding Organizer" title={<>Dukungan untuk<br /><em>rangkaian hari H</em>.</>} description="Layanan koordinasi dan perencanaan untuk membantu kebutuhan acara bergerak dalam satu alur." />
          <div className="service-grid wo-grid">
            {woServices.map((service) => (
              <article className="service-card" key={service.nama}>
                <p className="eyebrow">Wedding Organizer</p><h3>{service.nama}</h3><p>{service.description}</p>
                <ConsultationButton type="wedding" prefill={{ pilih: service.nama }} className="service-card__link">Tanyakan layanan <ArrowRight size={15} aria-hidden="true" /></ConsultationButton>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--cta">
        <div className="container cta-panel cta-panel--simple">
          <div className="cta-panel__copy"><p className="eyebrow">Mulai Merencanakan</p><h2>Ceritakan hari yang sedang kamu siapkan.</h2><p>Tanggal, venue, jumlah tamu, dan daftar kebutuhan akan membantu admin menyusun rekomendasi.</p><ConsultationButton type="wedding" className="button button--solid">Mulai Konsultasi <ArrowUpRight size={16} aria-hidden="true" /></ConsultationButton></div>
        </div>
      </section>
    </>
  );
}
