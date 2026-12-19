import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Scissors,
  Shirt,
  Sparkles,
} from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { editorialImages } from "@/data/gallery";
import { paketBusana as fallbackPaketBusana } from "@/data/packages";
import { istilah } from "@/data/services";
import { jahit as fallbackJahit, sewingInfo } from "@/data/pricing";
import { pageMetadata } from "@/lib/seo";
import { priceLabel, startingPriceLabel } from "@/lib/price";
import { getPublishedPackages, getPublishedPage, getPublishedPricing } from "@/lib/cms/public-content";

const fallbackDescription = "Sewa kebaya Malang, sewa baru, beli ready-to-wear, dan jahit kebaya custom di Dinar Weddover. Lihat paket busana dan konsultasikan kebutuhanmu.";

export async function generateMetadata() {
  const page = await getPublishedPage("/layanan/kebaya-busana/");
  return pageMetadata({
    title: page?.title ?? "Kebaya & Busana – Sewa, Beli, Jahit | Dinar Weddover",
    description: page?.subtitle || fallbackDescription,
    path: "/layanan/kebaya-busana/",
  });
}

const icons = [Shirt, Sparkles, Scissors, Sparkles];

export default async function KebayaPage() {
  const [page, cmsPackages, cmsPrices] = await Promise.all([
    getPublishedPage("/layanan/kebaya-busana/"),
    getPublishedPackages(),
    getPublishedPricing(),
  ]);
  const clothing = cmsPackages.filter((item) => item.package_type === "clothing");
  const clothingPackages = clothing.length ? clothing.map((item) => ({
    nama: item.name,
    harga: item.price,
    verif: item.price_verified,
    published: item.price_published,
    mulai: item.starting_price,
    rincian: item.description,
    publicDetails: item.items.map((entry) => entry.label),
  })) : fallbackPaketBusana;
  const sewing = cmsPrices.filter((item) => item.category === "jahit");
  const sewingPrices = sewing.length ? sewing.map((item) => ({
    nama: item.name,
    harga: item.price,
    verif: item.price_verified,
    published: item.price_published,
    mulai: item.starting_price,
  })) : fallbackJahit;
  return (
    <>
      <PageHero
        eyebrow="Kebaya & Busana"
        title={page?.title ? <>{page.title}</> : (
          <>
            Busana yang dirawat,
            <br />
            dipilih, dan <em>dijahit</em> dengan tenang.
          </>
        )}
        description={page?.subtitle || "Dari kebaya pengantin, wisuda, among, bridesmaids, dan acara keluarga hingga dress pesta dan busana sehari-hari. Temukan koleksi siap sewa, sewa baru, ready-to-wear, atau busana yang dibuat sesuai ukuranmu."}
        image={editorialImages.kebayaHero}
      >
        <ConsultationButton type="busana" className="button button--solid">
          Konsultasi Busana
          <ArrowUpRight size={16} aria-hidden="true" />
        </ConsultationButton>
        <Link href="/katalog" className="button button--outline">
          Lihat Koleksi
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="section" id="istilah">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Istilah Busana"
              title={
                <>
                  Empat istilah,
                  <br />
                  empat cara <em>memilikinya</em>.
                </>
              }
              description="Sebelum memilih, kenali dulu perbedaan istilahnya. Admin akan membantu menentukan mana yang paling sesuai dengan acara dan kebutuhanmu."
            />
            <Link href="/price-list#busana" className="text-link section-top__link">
              Lihat price list busana
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="term-grid">
            {istilah.map((term, index) => {
              const Icon = icons[index] ?? Sparkles;
              return (
                <Reveal
                  as="article"
                  key={term.nama}
                  className="term-card"
                  delay={index * 70}
                >
                  <span className="term-card__icon">
                    <Icon size={22} strokeWidth={1.4} aria-hidden="true" />
                  </span>
                  <p className="term-card__arti">{term.arti}</p>
                  <h3>{term.nama}</h3>
                  <p>{term.penjelasan}</p>
                  <p className="term-card__dinar">{term.dinar}</p>
                  {term.link ? (
                    <Link href={term.link} className="term-card__link">
                      {term.tombol}
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  ) : (
                    <ConsultationButton
                      type={term.form ?? "busana"}
                      prefill={{ kode: term.kode, jenis: term.jenis }}
                      className="term-card__link"
                    >
                      {term.tombol}
                      <ArrowRight size={15} aria-hidden="true" />
                    </ConsultationButton>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section--cream" id="paket">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Paket Busana Pengantin"
              title={
                <>
                  Satu paket,
                  <br />
                  untuk keluarga yang <em>lengkap</em>.
                </>
              }
              description="Pilihan sewa koleksi maupun sewa baru untuk akad dan resepsi, lengkap dengan busana ibu dan bapak sesuai rincian paket."
            />
            <ConsultationButton
              type="busana"
              className="text-link section-top__link"
            >
              Tanya paket busana
              <ArrowUpRight size={16} aria-hidden="true" />
            </ConsultationButton>
          </div>

          <div className="clothing-grid">
            {clothingPackages.map((item, index) => (
              <Reveal
                as="article"
                key={item.nama}
                className="clothing-card"
                delay={index * 50}
              >
                <div className="clothing-card__head">
                  <span className="clothing-card__index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="clothing-card__badge">
                    {/Baru|Baju/.test(item.nama) ? "Sewa baru" : "Sewa koleksi"}
                  </span>
                </div>
                <h3>{item.nama}</h3>
                <ul className="clothing-card__details">
                  {(item.publicDetails ?? [item.rincian]).map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                <p className="clothing-card__price">
                  {priceLabel(item, "Minta Penawaran")}
                </p>
                <ConsultationButton
                  type="busana"
                  prefill={{ kode: item.nama }}
                  className="clothing-card__cta"
                >
                  Tanya Paket Ini
                  <ArrowRight size={15} aria-hidden="true" />
                </ConsultationButton>
              </Reveal>
            ))}
          </div>
          <p className="section-note">
            Harga yang tercantum pada website ditampilkan sebagai acuan.
            Ketersediaan, ukuran, dan harga final tetap dikonfirmasi admin.
          </p>
        </div>
      </section>

      <section className="section" id="jahit">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Jahit & Payet"
              title={
                <>
                  Dibuat mengikuti ukuran
                  <br />
                  dan <em>caramu</em>.
                </>
              }
              description="Untuk busana yang ingin benar-benar pas, jahit custom bisa menjadi pilihan. Mulai dari kebaya sederhana hingga busana pengantin dengan payet."
            />
            <div className="price-callout">
              <span>Jasa jahit kebaya</span>
              <strong>
                {startingPriceLabel({
                  harga: sewingPrices[0]?.harga ?? null,
                  verif: sewingPrices[0]?.verif ?? false,
                  mulai: true,
                })}
              </strong>
            </div>
          </div>

          <div className="sewing-layout">
            <Reveal className="sewing-process">
              <p className="eyebrow">Ketentuan Pengerjaan</p>
              <h3>Waktu dan pembayaran yang jelas sejak awal.</h3>
              <div className="sewing-process__cards">
                {sewingInfo.cards.map((card) => (
                  <div key={card.title} className="sewing-process__card">
                    <Check size={16} aria-hidden="true" />
                    <div>
                      <strong>{card.title}</strong>
                      <p>{card.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="sewing-process__note">{sewingInfo.note}</p>
              <p className="sewing-process__note">
                Bawa referensi desain atau bahan yang kamu punya untuk membahas
                potongan dan detail. Fitting, penyesuaian, serta permak
                dikonfirmasi sesuai kondisi busana dan antrean.
              </p>
              <p className="sewing-process__note">
                Bahan payet termasuk dalam tarif payet. Harga jahit mulai dari
                daftar yang tercantum; harga akhir mengikuti model dan tingkat
                kesulitan.
              </p>
              <div className="sewing-process__actions">
                <ConsultationButton
                  type="jahit"
                  className="button button--solid"
                >
                  Konsultasi Jahit
                  <ArrowUpRight size={16} aria-hidden="true" />
                </ConsultationButton>
                <Link href="/price-list#jahit" className="button button--outline">
                  Lihat Daftar Harga
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <Reveal className="sewing-media" delay={100}>
              <Photo
                src={editorialImages.kebayaProcess.src}
                alt={editorialImages.kebayaProcess.alt}
                ratio="4 / 5"
                sizes="(min-width: 1024px) 40vw, 90vw"
              />
              <div className="sewing-media__caption">
                <span>Detail payet</span>
                <p>
                  Setiap area payet dikerjakan mengikuti tingkat kerumitan dan
                  luas pengerjaan.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section--forest">
        <div className="container split-panel">
          <Reveal className="split-panel__copy">
            <SectionHeading
              eyebrow="Koleksi"
              tone="light"
              title={
                <>
                  Cari kode koleksi
                  <br />
                  sebelum <em>chat</em>.
                </>
              }
              description="Cantumkan kode saat berkonsultasi agar admin lebih mudah mengecek ketersediaan, ukuran, dan harga."
            />
            <ul className="split-panel__list">
              <li>Busana pengantin sewa &amp; jual</li>
              <li>Kebaya wisuda hijab</li>
              <li>Basofi, beskap &amp; busana pria</li>
              <li>Ready-to-wear</li>
            </ul>
            <div className="split-panel__actions">
              <Link href="/katalog" className="button button--light">
                Buka Katalog
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <ConsultationButton
                type="busana"
                className="button button--ghost-light"
              >
                Tanya Ketersediaan
                <ArrowUpRight size={16} aria-hidden="true" />
              </ConsultationButton>
            </div>
          </Reveal>
          <Reveal className="split-panel__media" delay={100}>
            <Photo
              src={editorialImages.kebayaDetail.src}
              alt={editorialImages.kebayaDetail.alt}
              ratio="4 / 5"
              sizes="(min-width: 1024px) 36vw, 90vw"
            />
          </Reveal>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container class-promo">
          <div>
            <p className="eyebrow">Kelas Privat Fashion</p>
            <h2>Untuk perancang busana pemula.</h2>
            <p>
              Ceritakan kemampuanmu saat ini dan topik yang ingin dipelajari
              agar materi, jadwal, dan biaya dapat dibahas.
            </p>
          </div>
          <ConsultationButton
            type="kelas"
            prefill={{ pilih: "Perancang busana pemula" }}
            className="button button--solid"
          >
            Tanya Jadwal &amp; Biaya
            <ArrowUpRight size={16} aria-hidden="true" />
          </ConsultationButton>
        </div>
      </section>

      <section className="section section--cta">
        <div className="container">
          <Reveal className="cta-panel cta-panel--simple">
            <div className="cta-panel__copy">
              <p className="eyebrow">Belum Menentukan?</p>
              <h2>
                Mulai dari satu
                <br />
                percakapan saja.
              </h2>
              <p>
                Sampaikan acara, tanggal, dan ukuran perkiraanmu. Kami bantu
                memilih antara sewa koleksi, sewa baru, beli siap pakai, atau
                jahit custom.
              </p>
              <div className="cta-panel__actions">
                <ConsultationButton
                  type="busana"
                  className="button button--solid"
                >
                  Konsultasi Busana
                  <ArrowUpRight size={16} aria-hidden="true" />
                </ConsultationButton>
                <Link href="/price-list#busana" className="button button--light">
                  Lihat Harga Sewa
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="cta-panel__media cta-panel__media--small">
              <Photo
                src={editorialImages.kebayaHero.src}
                alt={editorialImages.kebayaHero.alt}
                ratio="4 / 5"
                sizes="(min-width: 1024px) 30vw, 80vw"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
