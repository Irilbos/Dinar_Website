import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageCircle,
} from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { editorialImages } from "@/data/gallery";
import { wedding as fallbackWedding } from "@/data/packages";
import { homepagePriceExamples, homepageServiceCards } from "@/data/public-listings";
import { advantages } from "@/data/services";
import { site as fallbackSite } from "@/data/site";
import { getPublicSite } from "@/lib/cms/public-site";
import { getPublishedPage, getPublishedPackages, getPublishedPricing, getPublishedServices } from "@/lib/cms/public-content";
import { works } from "@/data/gallery";
import { pageMetadata } from "@/lib/seo";
import { priceLabel } from "@/lib/price";
import { whatsappLink } from "@/lib/whatsapp";

export async function generateMetadata() {
  const page = await getPublishedPage("/");
  return pageMetadata({
    title: page?.title ?? "Makeup Pengantin Malang, Kebaya & Wedding | Dinar Weddover",
    description: page?.subtitle || fallbackSite.description,
    path: "/",
  });
}

const visibleWorks = works.filter((work) => work.tayang !== false).slice(0, 4);

type JsonRecord = Record<string, unknown>;
function record(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : {};
}
function textValue(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value : fallback;
}
function imageValue(value: unknown, fallback: string) {
  const raw = typeof value === "string" ? value : textValue(record(value).src);
  if (!raw) return fallback;
  if (raw.startsWith("/") || /^https:\/\//i.test(raw)) return raw;
  return `/images/${raw}`;
}

export default async function HomePage() {
  const [site, page, cmsPackages, cmsServices, cmsPricing] = await Promise.all([
    getPublicSite(),
    getPublishedPage("/"),
    getPublishedPackages(),
    getPublishedServices(),
    getPublishedPricing(),
  ]);
  const content = record(page?.content);
  const sectionList = Array.isArray(content.sections) ? content.sections.map(record) : [];
  const getSection = (key: string) => sectionList.find((section) => section.key === key) ?? {};
  const visible = (key: string) => getSection(key).is_visible !== false;
  const hero = getSection("hero");
  const servicesSection = getSection("services");
  const priceSection = getSection("price-examples");
  const aboutSection = getSection("about");
  const gallerySection = getSection("gallery");
  const packagesSection = getSection("packages");
  const testimonialSection = getSection("testimonials");
  const ctaSection = getSection("final-cta");
  const savedServiceCards = Array.isArray(servicesSection.items)
    ? servicesSection.items.map(record).filter((item) => typeof item.title === "string").slice(0, 4)
    : [];
  const serviceCards = savedServiceCards.length
    ? savedServiceCards.map((item, index) => ({
        number: textValue(item.number, String(index + 1).padStart(2, "0")),
        title: String(item.title),
        description: textValue(item.description),
        href: textValue(item.href, "/kontak/"),
        cta: textValue(item.cta, "Tanya layanan"),
        icon: textValue(item.icon, "sparkles"),
      }))
    : cmsServices.length
      ? cmsServices.map((service, index) => ({
        number: String(index + 1).padStart(2, "0"),
        title: service.name,
        description: service.description,
        href: service.cta_href || "/kontak/",
        cta: service.cta_label || "Tanya layanan",
        icon: service.slug.includes("busana") ? "scissors" : service.slug.includes("wedding") || service.slug.includes("pernikahan") ? "heart" : "sparkles",
      }))
      : homepageServiceCards;
  const homeWedding = cmsPackages.length
    ? cmsPackages.filter((item) => item.package_type === "wedding" && item.show_on_homepage)
      .map((item) => ({
        id: item.slug,
        nama: item.name,
        harga: item.price,
        verif: item.price_verified,
        published: item.price_published,
        mulai: item.starting_price,
        rangkaian: item.description,
        fasilitas: item.items.map((entry) => entry.label),
      }))
    : fallbackWedding;
  const homeExamples = (Array.isArray(priceSection.items)
    ? priceSection.items.map((item) => record(item)).filter((item) => typeof item.label === "string")
    : homepagePriceExamples).map((item) => {
      const label = String(item.label);
      const source = textValue(item.source);
      const packageSlug = source.startsWith("package:") ? source.slice("package:".length)
        : label === "Paket Wisuda" ? "makeup-website-wisuda"
          : label === "Paket Sewa Akad" ? "busana-1"
            : label === "Paket Wedding" ? "wedding-website-wedding"
              : null;
      const packageItem = packageSlug ? cmsPackages.find((candidate) => candidate.slug === packageSlug) : undefined;
      const [, pricingCategory, ...pricingName] = source.split(":");
      const pricingItem = pricingCategory
        ? cmsPricing.find((candidate) => candidate.category === pricingCategory && candidate.name === pricingName.join(":"))
        : label === "Sewa Kebaya Pengantin Akad"
          ? cmsPricing.find((candidate) => candidate.category === "sewa" && candidate.name === "Kebaya pengantin wanita akad")
          : undefined;
      const liveItem = packageItem ?? pricingItem;
      if (!liveItem) return item;
      return {
        ...item,
        detail: packageItem?.description || pricingItem?.description || item.detail,
        price: {
          harga: liveItem.price,
          verif: liveItem.price_verified,
          published: "price_published" in liveItem ? liveItem.price_published : false,
          mulai: Boolean(liveItem.starting_price) || source === "pricing:jahit:Kebaya",
        },
      };
    });
  const galleryItems = Array.isArray(gallerySection.items)
    ? gallerySection.items.map((item) => record(item)).filter((item) => typeof item.foto === "string")
    : visibleWorks;
  const aboutImages = Array.isArray(aboutSection.images) ? aboutSection.images.map(record) : [];
  const aboutPoints = Array.isArray(aboutSection.points) ? aboutSection.points.filter((item): item is string => typeof item === "string") : [];
  const sectionOrder = (key: string) => {
    const index = sectionList.findIndex((section) => section.key === key);
    const value = Number(getSection(key).display_order);
    return Number.isFinite(value) ? value : Math.max(0, index);
  };
  return (
    <div className="home-page-sections">
      <section className="home-hero" style={{ order: sectionOrder("hero") }} hidden={!visible("hero")}>
        <Image
          className="home-hero__background"
          src={imageValue(hero.image, "/images/dinar-hero.png")}
          alt=""
          fill
          priority
          sizes="100vw"
        />
        <div className="home-hero__overlay" aria-hidden="true" />
        <div className="container home-hero__grid">
          <Reveal className="home-hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__rule" aria-hidden="true" />
              {textValue(hero.eyebrow, "Makeup · Kebaya · Wedding Atelier, Malang")}
            </p>
            <h1 className="home-hero__title">{textValue(hero.title, "Dari rias dan kebaya hingga hari pernikahanmu")}</h1>
            <p className="home-hero__description">
              {textValue(hero.description, "Dinar Weddover membantu kamu menyiapkan penampilan untuk wisuda, acara keluarga, dan pernikahan. Pilih layanan makeup, temukan kebaya dari koleksi kami, atau rancang busana sesuai ukuranmu bersama Dinar. Untuk akad dan resepsi, kamu juga bisa berkonsultasi tentang dokumentasi, dekorasi, serta kebutuhan acara bersama vendor kolaborasi.")}
            </p>
            <div className="home-hero__actions">
              <Link
                href={textValue(record(hero.primaryCta).href, "/price-list/")}
                className="button button--solid"
              >
                {textValue(record(hero.primaryCta).label, "Lihat Price List")}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <ConsultationButton type="wedding" className="button button--outline">
                {textValue(record(hero.secondaryCta).label, "Konsultasi Wedding")}
                <ArrowRight size={16} aria-hidden="true" />
              </ConsultationButton>
            </div>
            <dl className="home-hero__facts">
              <div>
                <dt>Layanan</dt>
                <dd>Makeup, kebaya &amp; wedding</dd>
              </div>
              <div>
                <dt>Studio</dt>
                <dd>Malang, Jawa Timur</dd>
              </div>
              <div>
                <dt>Konsultasi</dt>
                <dd>Dengan janji temu</dd>
              </div>
            </dl>
          </Reveal>

        </div>

        <div className="home-hero__ribbon">
          <nav
            className="container home-hero__ribbon-inner"
            aria-label="Navigasi layanan"
          >
            <Link
              href="/layanan/makeup"
              className="home-hero__ribbon-link"
            >
              Makeup Pengantin
            </Link>
            <Link
              href="/layanan/kebaya-busana"
              className="home-hero__ribbon-link"
            >
              Kebaya Wisuda
            </Link>
            <Link href="/katalog" className="home-hero__ribbon-link">
              Sewa Busana
            </Link>
            <Link
              href="/layanan/kebaya-busana"
              className="home-hero__ribbon-link"
            >
              Jahit Custom
            </Link>
            <Link href="/paket-wedding" className="home-hero__ribbon-link">
              Paket Wedding
            </Link>
          </nav>
        </div>
      </section>

      <section className="section section--services" style={{ order: sectionOrder("services") }} hidden={!visible("services")}>
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Layanan Dinar"
              title={textValue(servicesSection.title, "Apa yang sedang kamu siapkan?")}
              description={textValue(servicesSection.description, "Pilih layanan yang paling dekat dengan kebutuhanmu.")}
            />
            <Link href="/layanan/makeup" className="text-link section-top__link">
              Mulai dari makeup
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="service-grid">
            {serviceCards.map((service, index) => (
              <Reveal
                as="article"
                key={service.number}
                className="service-card"
                delay={index * 70}
              >
                <div className="service-card__top">
                  <span className="service-card__number">{service.number}</span>
                  <ServiceIcon
                    name={service.icon}
                    className="service-card__icon"
                  />
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <Link href={service.href} className="service-card__link">
                  {service.cta}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="home-advantages">
            {advantages.map((item, index) => (
              <article className="home-advantage" key={item.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cream" style={{ order: sectionOrder("price-examples") }} hidden={!visible("price-examples")}>
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Contoh Harga"
              title={textValue(priceSection.title, "Mulai dengan gambaran yang lebih jelas.")}
              description={textValue(priceSection.description, "Harga dan ketersediaan dikonfirmasi admin.")}
            />
            <Link href="/price-list" className="text-link section-top__link">
              Lihat semua harga
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="price-example-grid">
            {homeExamples.map((item, index) => {
              const price = record(item.price);
              return (
              <Link
                href={textValue(item.href, "/price-list/")}
                className="price-example"
                key={`${String(item.label)}-${index}`}
              >
                <span className="price-example__label">{String(item.label)}</span>
                <strong>{priceLabel({ harga: typeof price.harga === "number" ? price.harga : null, verif: price.verif === true, published: price.published === true, mulai: price.mulai === true })}</strong>
                <span className="price-example__detail">{String(item.detail ?? "")}</span>
                <span className="price-example__link">
                  Lihat rincian <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            );})}
          </div>
        </div>
      </section>

      <section className="section section--cream" style={{ order: sectionOrder("about") }} hidden={!visible("about")}>
        <div className="container editorial-grid">
          <Reveal className="editorial-media">
            <div className="editorial-media__main">
              <Photo
                src={imageValue(aboutSection.image, textValue(aboutImages[0]?.src, editorialImages.aboutMain.src))}
                alt={textValue(aboutImages[0]?.alt, editorialImages.aboutMain.alt)}
                ratio="4 / 5"
                sizes="(min-width: 1024px) 40vw, 90vw"
              />
            </div>
            <div className="editorial-media__detail">
              <Photo
                src={textValue(aboutImages[1]?.src, editorialImages.aboutDetail.src)}
                alt={textValue(aboutImages[1]?.alt, editorialImages.aboutDetail.alt)}
                ratio="3 / 4"
                sizes="(min-width: 1024px) 18vw, 45vw"
              />
            </div>
            <span className="editorial-media__stamp">
              Dinar
              <small>Weddover</small>
            </span>
          </Reveal>

          <Reveal className="editorial-copy" delay={100}>
            <SectionHeading
              eyebrow="Tentang Dinar"
              title={textValue(aboutSection.title, "Kecantikan yang terasa seperti kamu sendiri.")}
              description={textValue(aboutSection.description, "Dinar Weddover adalah studio rias dan busana di Malang.")}
            />
            <p className="editorial-copy__text">
              {textValue(aboutSection.body, "Kami mendengarkan cerita, karakter, dan rangkaian acaramu sebelum menentukan look, bahan, serta detail busana.")}
            </p>
            <ul className="editorial-list">
              {(aboutPoints.length ? aboutPoints : ["Konsultasi look dan busana sebelum hari H", "Makeup, kebaya, jahit, dan wedding dalam satu tempat", "Detail acara dibicarakan dengan tenang dan personal"]).map((point) => <li key={point}>
                <Check size={16} aria-hidden="true" />
                {point}
              </li>)}
            </ul>
            <Link href="/tentang-dinar" className="button button--outline">
              Kenali Dinar
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section section--gallery-preview" style={{ order: sectionOrder("gallery") }} hidden={!visible("gallery")}>
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Karya Pilihan"
              title={textValue(gallerySection.title, "Karya yang pernah singgah di atelier.")}
              description={textValue(gallerySection.description, "Lihat koleksi karya Dinar Weddover.")}
            />
            <Link href="/katalog" className="text-link section-top__link">
              Lihat semua karya
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="gallery-preview">
            {galleryItems.slice(0, 4).map((work, index) => (
              <Reveal
                key={`${String(work.foto)}-${index}`}
                className={`gallery-preview__item gallery-preview__item--${index + 1}`}
                delay={index * 60}
              >
                <Link href="/katalog" className="gallery-preview__link">
                  <Photo
                    src={String(work.foto).startsWith("/") ? String(work.foto) : `/images/${String(work.foto)}`}
                    alt={`${String(work.judul ?? "Karya Dinar")}, karya Dinar Weddover Malang`}
                    ratio={index % 2 === 0 ? "4 / 5" : "3 / 4"}
                    sizes="(min-width: 1024px) 25vw, 50vw"
                  />
                  <span className="gallery-preview__label">
                    {String(work.judul ?? "Karya Dinar")}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--forest" style={{ order: sectionOrder("packages") }} hidden={!visible("packages")}>
        <div className="container">
          <div className="section-top section-top--light">
            <SectionHeading
              eyebrow="Paket Wedding"
              tone="light"
              title={textValue(packagesSection.title, "Paket wedding yang bisa dimulai dari satu percakapan.")}
              description={textValue(packagesSection.description, "Harga dan cakupan akhir dikonfirmasi sebelum memutuskan.")}
            />
            <Link
              href="/paket-wedding"
              className="text-link text-link--light section-top__link"
            >
              Bandingkan semua paket
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="wedding-preview">
            {homeWedding.map((item, index) => (
              <Reveal
                as="article"
                key={item.id}
                className="wedding-preview__card"
                delay={index * 80}
              >
                <div className="wedding-preview__head">
                  <p className="wedding-preview__kicker">Paket {item.nama}</p>
                  <h3>{item.rangkaian}</h3>
                  <p className="wedding-preview__price">
                    {item.harga ? priceLabel(item, "Minta Penawaran") : "Minta Penawaran"}
                  </p>
                </div>
                <ul>
                  {item.fasilitas.slice(0, 4).map((facility) => (
                    <li key={facility}>{facility}</li>
                  ))}
                </ul>
                <ConsultationButton
                  type="wedding"
                  prefill={{ pilih: `Paket ${item.nama}` }}
                  className="wedding-preview__cta"
                >
                  Tanya Paket {item.nama}
                  <ArrowRight size={15} aria-hidden="true" />
                </ConsultationButton>
              </Reveal>
            ))}
          </div>

          <p className="section-note section-note--light">
            Semua paket mencantumkan bonus makeup dan busana keluarga serta
            pendamping. Admin akan merinci cakupannya sesuai kebutuhan acaramu.
          </p>
        </div>
      </section>

      <section className="section section--testimonials" style={{ order: sectionOrder("testimonials") }} hidden={!visible("testimonials")}>
        <div className="container">
          <SectionHeading
            eyebrow={textValue(testimonialSection.title, "Kata Mereka")}
            align="center"
            title={
              <>
                Cerita setelah
                <br />
                riasan selesai.
              </>
            }
          />
          <div className="testimonial-grid">
            {site.testimonials.map((testimonial, index) => (
              <Reveal
                as="figure"
                key={testimonial.name}
                className="testimonial"
                delay={index * 100}
              >
                <span className="testimonial__mark" aria-hidden="true">
                  “
                </span>
                <blockquote>{testimonial.quote}</blockquote>
                <figcaption>{testimonial.name}</figcaption>
              </Reveal>
            ))}
          </div>
          <div className="testimonials__footer">
            <a
              href={site.contact.ig[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              <InstagramIcon size={16} />
              Lihat keseharian Dinar di Instagram
            </a>
          </div>
        </div>
      </section>

      <section className="section section--cta" style={{ order: sectionOrder("final-cta") }} hidden={!visible("final-cta")}>
        <div className="container">
          <Reveal className="cta-panel">
            <div className="cta-panel__media">
              <Photo
                src={imageValue(ctaSection.image, editorialImages.cta.src)}
                alt={textValue(record(ctaSection.image).alt, editorialImages.cta.alt)}
                ratio="16 / 10"
                sizes="(min-width: 1024px) 55vw, 100vw"
              />
            </div>
            <div className="cta-panel__copy">
              <p className="eyebrow">{textValue(ctaSection.eyebrow, "Mulai dari sini")}</p>
              <h2>{textValue(ctaSection.title, "Ceritakan acaramu, kami bantu merangkainya.")}</h2>
              <p>{textValue(ctaSection.description, "Admin Dinar akan membantu mengecek jadwal dan kecocokan paket.")}</p>
              <div className="cta-panel__actions">
                <ConsultationButton
                  type="wedding"
                  className="button button--solid"
                >
                  {textValue(record(ctaSection.button).label, "Konsultasi Wedding")}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </ConsultationButton>
                <a
                  href={whatsappLink(site.whatsappGreeting, site.contact.wa)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button--light"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
