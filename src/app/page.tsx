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
import { wedding } from "@/data/packages";
import { homepagePriceExamples } from "@/data/public-listings";
import { advantages, serviceHighlights } from "@/data/services";
import { site as fallbackSite } from "@/data/site";
import { getPublicSite } from "@/lib/cms/public-site";
import { works } from "@/data/gallery";
import { pageMetadata } from "@/lib/seo";
import { formatRupiah, priceLabel } from "@/lib/price";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata = pageMetadata({
  title:
    "Makeup Pengantin Malang, Kebaya & Wedding | Dinar Weddover",
  description: fallbackSite.description,
  path: "/",
});

const visibleWorks = works.filter((work) => work.tayang !== false).slice(0, 4);

export default async function HomePage() {
  const site = await getPublicSite();
  return (
    <>
      <section className="home-hero">
        <Image
          className="home-hero__background"
          src="/images/dinar-hero.png"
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
              Makeup · Kebaya · Wedding Atelier, Malang
            </p>
            <h1 className="home-hero__title">
              <span className="home-hero__title-line">Riasan yang</span>{" "}
              <span className="home-hero__title-line">
                <em>personal</em>, busana
              </span>{" "}
              <span className="home-hero__title-line">yang menyimpan</span>{" "}
              <span className="home-hero__title-line">cerita.</span>
            </h1>
            <p className="home-hero__description">
              Dinar Weddover menyatukan makeup pengantin, kebaya, dan kebutuhan
              wedding dalam satu layanan di Malang. Datang dengan ceritamu, kami
              bantu merangkainya menjadi look yang terasa paling kamu.
            </p>
            <div className="home-hero__actions">
              <ConsultationButton
                type="pengantin"
                className="button button--solid"
              >
                Jadwalkan Konsultasi
                <ArrowUpRight size={16} aria-hidden="true" />
              </ConsultationButton>
              <Link href="/katalog" className="button button--outline">
                Jelajahi Koleksi
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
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
              Wedding Package
            </Link>
          </nav>
        </div>
      </section>

      <section className="section section--services">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Layanan Dinar"
              title={
                <>
                  Dari riasan sampai busana,
                  <br />
                  satu cerita yang utuh.
                </>
              }
              description="Pilih layanan yang paling dekat dengan kebutuhanmu. Setiap paket bisa dikonsultasikan lebih dulu sebelum memutuskan."
            />
            <Link href="/layanan/makeup" className="text-link section-top__link">
              Mulai dari makeup
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="service-grid">
            {serviceHighlights.map((service, index) => (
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

      <section className="section section--cream">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Contoh Harga"
              title={
                <>
                  Mulai dengan gambaran
                  <br />
                  <em>yang lebih jelas.</em>
                </>
              }
              description="Beberapa harga yang tercantum pada katalog Dinar. Harga akhir, jadwal, dan ketersediaan tetap dikonfirmasi admin."
            />
            <Link href="/price-list" className="text-link section-top__link">
              Lihat semua harga
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="price-example-grid">
            {homepagePriceExamples.map((item) => (
              <Link
                href={item.href}
                className="price-example"
                key={item.label}
              >
                <span className="price-example__label">{item.label}</span>
                <strong>{priceLabel(item.price)}</strong>
                <span className="price-example__detail">{item.detail}</span>
                <span className="price-example__link">
                  Lihat rincian <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container editorial-grid">
          <Reveal className="editorial-media">
            <div className="editorial-media__main">
              <Photo
                src={editorialImages.aboutMain.src}
                alt={editorialImages.aboutMain.alt}
                ratio="4 / 5"
                sizes="(min-width: 1024px) 40vw, 90vw"
              />
            </div>
            <div className="editorial-media__detail">
              <Photo
                src={editorialImages.aboutDetail.src}
                alt={editorialImages.aboutDetail.alt}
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
              title={
                <>
                  Kecantikan yang terasa
                  <br />
                  seperti <em>kamu sendiri</em>.
                </>
              }
              description="Dinar Weddover adalah studio rias dan busana di Malang yang menyatukan makeup pengantin, kebaya, dan kebutuhan wedding dalam satu atelier."
            />
            <p className="editorial-copy__text">
              Bukan tentang mengubah wajah menjadi orang lain, tetapi tentang
              menemukan versi paling percaya diri dari dirimu. Kami mendengarkan
              cerita, karakter, dan rangkaian acaramu sebelum menentukan look,
              bahan, serta detail busana.
            </p>
            <ul className="editorial-list">
              <li>
                <Check size={16} aria-hidden="true" />
                Konsultasi look dan busana sebelum hari H
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                Makeup, kebaya, jahit, dan wedding dalam satu tempat
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                Detail acara dibicarakan dengan tenang dan personal
              </li>
            </ul>
            <Link href="/tentang-dinar" className="button button--outline">
              Kenali Dinar
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section section--gallery-preview">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Karya Pilihan"
              title={
                <>
                  Karya yang pernah
                  <br />
                  singgah di atelier.
                </>
              }
              description="Potongan momen dari riasan dan busana yang kami kerjakan. Lihat koleksi lengkap untuk menemukan titik awal look-mu."
            />
            <Link href="/katalog" className="text-link section-top__link">
              Lihat semua karya
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="gallery-preview">
            {visibleWorks.map((work, index) => (
              <Reveal
                key={work.foto}
                className={`gallery-preview__item gallery-preview__item--${index + 1}`}
                delay={index * 60}
              >
                <Link href="/katalog" className="gallery-preview__link">
                  <Photo
                    src={work.foto}
                    alt={`${work.judul}, karya Dinar Weddover Malang`}
                    ratio={index % 2 === 0 ? "4 / 5" : "3 / 4"}
                    sizes="(min-width: 1024px) 25vw, 50vw"
                  />
                  <span className="gallery-preview__label">
                    {work.judul}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--forest">
        <div className="container">
          <div className="section-top section-top--light">
            <SectionHeading
              eyebrow="Paket Wedding"
              tone="light"
              title={
                <>
                  Paket wedding yang bisa dimulai
                  <br />
                  dari satu percakapan.
                </>
              }
              description="Rias, busana, dan rangkaian acara yang disusun bersama. Harga dan cakupan akhir selalu dikonfirmasi sebelum kamu memutuskan."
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
            {wedding.map((item, index) => (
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
                    {formatRupiah(item.harga ?? 0)}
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

      <section className="section section--testimonials">
        <div className="container">
          <SectionHeading
            eyebrow="Kata Mereka"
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

      <section className="section section--cta">
        <div className="container">
          <Reveal className="cta-panel">
            <div className="cta-panel__media">
              <Photo
                src={editorialImages.cta.src}
                alt={editorialImages.cta.alt}
                ratio="16 / 10"
                sizes="(min-width: 1024px) 55vw, 100vw"
              />
            </div>
            <div className="cta-panel__copy">
              <p className="eyebrow">Mulai dari sini</p>
              <h2>
                Ceritakan acaramu,
                <br />
                kami bantu merangkainya.
              </h2>
              <p>
                Bagikan tanggal, lokasi, dan inspirasi look-mu. Admin Dinar akan
                membantu mengecek jadwal, kecocokan paket, dan langkah
                berikutnya.
              </p>
              <div className="cta-panel__actions">
                <ConsultationButton
                  type="wedding"
                  className="button button--solid"
                >
                  Konsultasi Wedding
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
    </>
  );
}
