import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { editorialImages } from "@/data/gallery";
import { kelas, makeupAcara, pengantin, wisuda } from "@/data/services";
import { pageMetadata } from "@/lib/seo";
import { priceLabel } from "@/lib/price";
import { getPublishedPackages, getPublishedPage } from "@/lib/cms/public-content";

const fallbackDescription = "Paket makeup pengantin paes dan non-paes, makeup wisuda, serta makeup acara di Malang. Cek harga dan jadwal Dinar Weddover lewat WhatsApp.";

export async function generateMetadata() {
  const page = await getPublishedPage("/layanan/makeup/");
  return pageMetadata({
    title: page?.title ?? "Makeup Pengantin & Wisuda Malang – Dinar Weddover",
    description: page?.subtitle || fallbackDescription,
    path: "/layanan/makeup/",
  });
}

const galleryImages = editorialImages.gallery.slice(0, 4);

export default async function MakeupPage() {
  const [page, cmsPackages] = await Promise.all([
    getPublishedPage("/layanan/makeup/"),
    getPublishedPackages(),
  ]);
  const makeupPackages = cmsPackages.filter((item) => item.package_type === "makeup");
  const cmsWisuda = makeupPackages.filter((item) => item.slug.includes("wisuda") && item.slug !== "makeup-website-wisuda");
  const cmsPengantin = makeupPackages.filter((item) => item.slug.includes("pengantin"));
  const toMakeupPackage = (item: (typeof makeupPackages)[number]) => ({
    id: item.slug,
    nama: item.name,
    harga: item.price,
    verif: item.price_verified,
    published: item.price_published,
    mulai: item.starting_price,
    fasilitas: item.items.map((entry) => entry.label).join(", ") || item.description,
  });
  const wisudaItems = cmsWisuda.length ? cmsWisuda.map(toMakeupPackage) : wisuda;
  const pengantinItems = cmsPengantin.length ? cmsPengantin.map(toMakeupPackage) : pengantin;
  return (
    <>
      <PageHero
        eyebrow="Makeup Dinar"
        title={
          <>
            Riasan untuk panggung kecil
            <br />
            dan <em>hari besar</em>.
          </>
        }
        description={page?.subtitle || "Dari wisuda hingga resepsi pernikahan, setiap riasan disusun mengikuti karakter, busana, dan pakem adat pilihanmu."}
        image={editorialImages.makeupHero}
      >
        <ConsultationButton
          type="pengantin"
          className="button button--solid"
        >
          Cek Jadwal Pengantin
          <ArrowUpRight size={16} aria-hidden="true" />
        </ConsultationButton>
        <Link href="/price-list#wisuda" className="button button--outline">
          Lihat Price List
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="section section--compact" id="pengantin">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Makeup Pengantin"
              title={
                <>
                  Dua arah riasan,
                  <br />
                  satu wajah yang <em>kamu</em>.
                </>
              }
              description="Tersedia rias pengantin dengan paes maupun non-paes, ditangani langsung by Owner. Pilih yang paling sesuai dengan adat dan busanamu."
            />
            <div className="section-aside">
              <span className="section-aside__icon">
                <Clock3 size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <p>
                Jadwal pengantin sebaiknya dikonfirmasi lebih awal, terutama
                untuk akhir pekan dan musim pernikahan.
              </p>
            </div>
          </div>

          <div className="makeup-grid makeup-grid--duo">
            {pengantinItems.map((item, index) => (
              <Reveal
                as="article"
                key={item.id}
                className="makeup-card makeup-card--editorial"
                delay={index * 80}
              >
                <div className="makeup-card__body">
                  <p className="makeup-card__tag">
                    {index === 1 ? "Dengan paes" : "Tanpa paes"} · By Owner
                  </p>
                  <h3>{item.nama}</h3>
                  <p className="makeup-card__price">{priceLabel(item)}</p>
                  <p className="makeup-card__facility">{item.fasilitas}</p>
                  <ConsultationButton
                    type="pengantin"
                    prefill={{ pilih: `${item.nama} by Owner` }}
                    className="makeup-card__cta"
                  >
                    Tanya Jadwal {item.nama}
                    <ArrowRight size={15} aria-hidden="true" />
                  </ConsultationButton>
                </div>
                <div className="makeup-card__media">
                  <Photo
                    src={
                      index === 0
                        ? editorialImages.makeupDetail.src
                        : editorialImages.makeupGallery.src
                    }
                    alt={
                      index === 0
                        ? editorialImages.makeupDetail.alt
                        : editorialImages.makeupGallery.alt
                    }
                    ratio="4 / 5"
                    sizes="(min-width: 1024px) 24vw, 80vw"
                  />
                </div>
              </Reveal>
            ))}
          </div>
          <p className="section-note">
            Harga di atas adalah harga layanan makeup pengantin by Owner. Detail
            kebutuhan acara dan ketersediaan jadwal dikonfirmasi admin.
          </p>
        </div>
      </section>

      <section className="section section--cream" id="wisuda">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Makeup Wisuda"
              title={
                <>
                  Tiga paket,
                  <br />
                  untuk hari <em>kelulusan</em>.
                </>
              }
              description="Lily mencakup makeup dan hijab styling, Rose makeup dan hairdo, sedangkan Sakura menambahkan kebaya."
            />
            <Link href="/katalog#wisuda" className="text-link section-top__link">
              Lihat kebaya wisuda
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="makeup-grid makeup-grid--trio">
            {wisudaItems.map((item, index) => (
              <Reveal
                as="article"
                key={item.id}
                className="makeup-card makeup-card--simple"
                delay={index * 70}
              >
                <p className="makeup-card__tag">Paket Wisuda</p>
                <h3>{item.nama}</h3>
                <p className="makeup-card__price">{priceLabel(item)}</p>
                <p className="makeup-card__facility">{item.fasilitas}</p>
                <ConsultationButton
                  type="makeup"
                  prefill={{ pilih: `Paket Wisuda ${item.nama}` }}
                  className="makeup-card__cta"
                >
                  Tanya Paket {item.nama}
                  <ArrowRight size={15} aria-hidden="true" />
                </ConsultationButton>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="acara">
        <div className="container editorial-grid">
          <Reveal className="editorial-media">
            <div className="editorial-media__main">
              <Photo
                src={editorialImages.makeupHero.src}
                alt={editorialImages.makeupHero.alt}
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
          </Reveal>

          <Reveal className="editorial-copy" delay={100}>
            <SectionHeading
              eyebrow="Makeup Acara"
              title={
                <>
                  Untuk acara yang
                  <br />
                  tidak selalu <em>formal</em>.
                </>
              }
              description="Selain pengantin dan wisuda, Dinar melayani rias untuk penerima tamu, keluarga, pesta, acara khusus, hingga kebutuhan makeup harian."
            />
            <ul className="tag-list">
              {makeupAcara.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="editorial-copy__actions">
              <ConsultationButton
                type="makeup"
                className="button button--solid"
              >
                Minta Penawaran
                <ArrowUpRight size={16} aria-hidden="true" />
              </ConsultationButton>
              <span className="inline-note">
                <MapPin size={15} aria-hidden="true" />
                Malang &amp; sekitarnya
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--cream" id="kelas">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Kelas Privat Makeup"
              title={
                <>
                  Belajar sesuai
                  <br />
                  kebutuhan <em>dan tujuanmu</em>.
                </>
              }
              description="Ceritakan kemampuan saat ini dan topik yang ingin dipelajari agar materi, jadwal, dan biayanya bisa dibahas."
            />
            <ConsultationButton
              type="kelas"
              prefill={{ pilih: kelas[0] }}
              className="text-link section-top__link"
            >
              Tanya jadwal &amp; biaya
              <ArrowUpRight size={16} aria-hidden="true" />
            </ConsultationButton>
          </div>
          <div className="makeup-grid makeup-grid--trio">
            {kelas.slice(0, 3).map((item, index) => (
              <Reveal
                as="article"
                key={item}
                className="makeup-card makeup-card--simple"
                delay={index * 70}
              >
                <p className="makeup-card__tag">Kelas Privat</p>
                <h3>{item}</h3>
                <p className="makeup-card__facility">
                  Materi dan jadwal dibahas sesuai pengalaman dan kebutuhanmu.
                </p>
                <ConsultationButton
                  type="kelas"
                  prefill={{ pilih: item }}
                  className="makeup-card__cta"
                >
                  Tanya kelas ini
                  <ArrowRight size={15} aria-hidden="true" />
                </ConsultationButton>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--gallery-preview">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Galeri Makeup"
              title="Detail yang berbicara lebih dulu."
              description="Tekstur kulit, garis mata, dan sentuhan akhir yang menyatu dengan busana."
            />
            <Link href="/katalog#makeup" className="text-link section-top__link">
              Buka galeri makeup
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="makeup-gallery">
            {galleryImages.map((image, index) => (
              <Reveal
                key={image.src}
                className={`makeup-gallery__item makeup-gallery__item--${index + 1}`}
                delay={index * 60}
              >
                <Photo
                  src={image.src}
                  alt={image.alt}
                  ratio={index % 2 === 0 ? "4 / 5" : "3 / 4"}
                  sizes="(min-width: 1024px) 24vw, 50vw"
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cta">
        <div className="container">
          <Reveal className="cta-panel cta-panel--simple">
            <div className="cta-panel__copy">
              <p className="eyebrow">Jadwal &amp; Ketersediaan</p>
              <h2>
                Tanggal acaramu
                <br />
                sudah ditentukan?
              </h2>
              <p>
                Kirim tanggal, lokasi, dan jenis acara. Kami akan mengecek
                ketersediaan jadwal makeup sebelum kamu memilih paket.
              </p>
              <div className="cta-panel__actions">
                <ConsultationButton
                  type="makeup"
                  className="button button--solid"
                >
                  Cek Jadwal Makeup
                  <ArrowUpRight size={16} aria-hidden="true" />
                </ConsultationButton>
                <Link href="/kontak" className="button button--light">
                  Hubungi Dinar
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="cta-panel__media cta-panel__media--small">
              <Photo
                src={editorialImages.makeupDetail.src}
                alt={editorialImages.makeupDetail.alt}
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
