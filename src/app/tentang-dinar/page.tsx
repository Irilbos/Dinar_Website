import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Scissors,
  Sparkles,
} from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { editorialImages, works } from "@/data/gallery";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";
import { getPublishedPage } from "@/lib/cms/public-content";

const fallbackDescription = "Kenali Dinar Weddover, studio rias dan busana di Malang yang menyatukan makeup pengantin, kebaya, jahit custom, dan kebutuhan wedding dalam satu atelier.";

export async function generateMetadata() {
  const page = await getPublishedPage("/tentang-dinar/");
  return pageMetadata({
    title: page?.title ?? "Tentang Dinar – Perias & Perancang Kebaya di Malang",
    description: page?.subtitle || fallbackDescription,
    path: "/tentang-dinar/",
  });
}

const fallbackStory = "Dalam merancang kebaya, kami memperhatikan bentuk, bahan, ukuran, serta kenyamanan saat dikenakan. Untuk makeup pengantin, kami menyesuaikan tampilan dengan karakter, busana, dan pakem adat yang dipilih. Pengalaman akademik founder dalam bidang fashion juga menjadi dasar layanan konsultasi busana dan kelas privat.";
const fallbackValues = [
  "Mengikuti perkembangan gaya — Kami mendiskusikan referensi makeup dan fashion yang sesuai dengan acara dan preferensimu.",
  "Memperhatikan karakter dan pakem — Detail rias dan busana disesuaikan dengan tradisi atau gaya yang kamu pilih.",
  "Membantu kebutuhan acara melalui satu jalur konsultasi — Mulai dari fitting kebaya dan penentuan look hingga rekomendasi vendor.",
];
const valueIcons = [Heart, Scissors, Sparkles];

const steps = [
  {
    number: "01",
    title: "Ceritakan acaramu",
    body: "Mulai lewat WhatsApp. Sampaikan tanggal, lokasi, dan inspirasi yang sedang kamu kumpulkan.",
  },
  {
    number: "02",
    title: "Tentukan arah look",
    body: "Kami membahas karakter riasan, pilihan busana, serta detail acara yang memengaruhi jadwal dan kebutuhan.",
  },
  {
    number: "03",
    title: "Siapkan detailnya",
    body: "Ukuran, fitting, dan rangkaian acara disusun bersama. Semua penyesuaian dikonfirmasi sebelum hari pelaksanaan.",
  },
  {
    number: "04",
    title: "Nikmati hari H",
    body: "Datang dengan tenang. Tim Dinar menyiapkan riasan dan busana agar kamu bisa fokus pada momen yang sedang berlangsung.",
  },
];

export default async function AboutPage() {
  const page = await getPublishedPage("/tentang-dinar/");
  const aboutContent = page?.content.about && typeof page.content.about === "object" && !Array.isArray(page.content.about)
    ? page.content.about as Record<string, unknown>
    : {};
  const story = typeof aboutContent.story === "string" && aboutContent.story.trim()
    ? aboutContent.story
    : fallbackStory;
  const workValues = Array.isArray(aboutContent.values)
    ? aboutContent.values.filter((item): item is string => typeof item === "string")
    : fallbackValues;
  const aboutHeroImage = typeof aboutContent.heroImage === "string" && aboutContent.heroImage
    ? { src: aboutContent.heroImage, alt: typeof aboutContent.heroImageAlt === "string" ? aboutContent.heroImageAlt : "Dinar Weddover, wedding and kebaya atelier di Malang" }
    : editorialImages.tentangHero;
  return (
    <>
      <PageHero
        eyebrow="Tentang Dinar"
        title={typeof aboutContent.heroTitle === "string" ? <>{aboutContent.heroTitle}</> : (
          <>
            Kenali Dinar lebih dekat
          </>
        )}
        description={page?.subtitle || "Dinar Weddover berangkat dari tata rias dan perancangan busana. Selama lebih dari 10 tahun mendampingi kebutuhan pernikahan, kami belajar bahwa setiap pasangan punya cara sendiri untuk merayakan hari pentingnya."}
        image={aboutHeroImage}
      >
        <ConsultationButton
          type="wedding"
          className="button button--solid"
        >
          Mulai Konsultasi
          <ArrowUpRight size={16} aria-hidden="true" />
        </ConsultationButton>
        <Link href="/katalog" className="button button--outline">
          Lihat Koleksi
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="section">
        <div className="container editorial-grid editorial-grid--reverse">
          <Reveal className="editorial-copy">
            <SectionHeading
              eyebrow="Satu Atelier, Banyak Cerita"
              title={
                <>
                  Ruang untuk merias,
                  <br />
                  merancang, dan <em>menenangkan</em>.
                </>
              }
              description="Makeup pengantin, kebaya wisuda, busana acara, jahit custom, hingga paket wedding hadir dalam satu tempat."
            />
            {story.split(/\n{2,}/).filter(Boolean).map((paragraph, index) => (
              <p className="editorial-copy__text" key={index}>{paragraph}</p>
            ))}
            <div className="editorial-signature">
              <span className="editorial-signature__mark" aria-hidden="true">
                D
              </span>
              <span>
                Dinar Weddover
                <small>{site.city}, {site.region}</small>
              </span>
            </div>
          </Reveal>

          <Reveal className="editorial-media editorial-media--right" delay={100}>
            <div className="editorial-media__main">
              <Photo
                src={editorialImages.aboutDetail.src}
                alt={editorialImages.aboutDetail.alt}
                ratio="4 / 5"
                sizes="(min-width: 1024px) 40vw, 90vw"
              />
            </div>
            <div className="editorial-media__detail">
              <Photo
                src={editorialImages.kebayaProcess.src}
                alt={editorialImages.kebayaProcess.alt}
                ratio="3 / 4"
                sizes="(min-width: 1024px) 18vw, 45vw"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHeading
            eyebrow="Cara Kami Bekerja"
            title={
              <>
                Tiga hal yang selalu
                <br />
                kami pegang.
              </>
            }
            align="center"
          />
          <div className="value-grid">
            {workValues.map((value, index) => {
              const Icon = valueIcons[index % valueIcons.length];
              const [title, ...descriptionParts] = value.split(" — ");
              return (
                <Reveal
                  as="article"
                  key={value}
                  className="value-card"
                  delay={index * 80}
                >
                  <span className="value-card__icon">
                    <Icon size={24} strokeWidth={1.4} aria-hidden="true" />
                  </span>
                  <h3>{title}</h3>
                  {descriptionParts.length > 0 && <p>{descriptionParts.join(" — ")}</p>}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Alur Konsultasi"
              title={
                <>
                  Empat langkah,
                  <br />
                  tanpa rasa terburu-buru.
                </>
              }
              description="Alur ini fleksibel. Kamu bisa mulai dari mana saja, termasuk hanya ingin bertanya tentang satu layanan."
            />
            <ConsultationButton
              type="kelas"
              className="text-link section-top__link"
            >
              Tanya kelas &amp; kursus
              <ArrowUpRight size={16} aria-hidden="true" />
            </ConsultationButton>
          </div>
          <ol className="process-grid">
            {steps.map((step, index) => (
              <Reveal
                as="li"
                key={step.number}
                className="process-step"
                delay={index * 70}
              >
                <span className="process-step__number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--forest">
        <div className="container quote-panel">
          <Reveal>
            <p className="eyebrow eyebrow--light">Yang Kami Jaga</p>
            <blockquote>
              “Look yang tepat tidak membuatmu menjadi orang lain. Ia membuatmu
              lebih mudah dikenali sebagai dirimu sendiri.”
            </blockquote>
            <p className="quote-panel__source">Dinar Weddover · Malang</p>
          </Reveal>
          <Reveal className="quote-panel__media" delay={100}>
            <Photo
              src={editorialImages.aboutMain.src}
              alt={editorialImages.aboutMain.alt}
              ratio="4 / 5"
              sizes="(min-width: 1024px) 30vw, 80vw"
            />
          </Reveal>
        </div>
      </section>

      <section className="section section--gallery-preview">
        <div className="container">
          <div className="section-top">
            <SectionHeading
              eyebrow="Karya"
              title="Sedikit cuplikan dari atelier."
              description="Riasan dan busana yang pernah menemani acara-acara kecil maupun besar."
            />
            <Link href="/katalog" className="text-link section-top__link">
              Buka katalog
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="gallery-preview gallery-preview--trio">
            {works
              .filter((work) => work.tayang !== false)
              .slice(0, 3)
              .map((work, index) => (
                <Reveal
                  key={work.foto}
                  className={`gallery-preview__item gallery-preview__item--${index + 1}`}
                  delay={index * 60}
                >
                  <Link href="/katalog" className="gallery-preview__link">
                    <Photo
                      src={work.foto}
                      alt={`${work.judul}, karya Dinar Weddover Malang`}
                      ratio="4 / 5"
                      sizes="(min-width: 1024px) 33vw, 100vw"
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

      <section className="section section--cta">
        <div className="container">
          <Reveal className="cta-panel cta-panel--simple">
            <div className="cta-panel__copy">
              <p className="eyebrow">Kenalan Lebih Dekat</p>
              <h2>
                Ada acara yang sedang
                <br />
                kamu siapkan?
              </h2>
              <p>
                Ceritakan kebutuhanmu. Kami akan membantu mengecek jadwal dan
                merekomendasikan layanan yang paling sesuai.
              </p>
              <div className="cta-panel__actions">
                <ConsultationButton
                  type="makeup"
                  className="button button--solid"
                >
                  Konsultasi Sekarang
                  <ArrowUpRight size={16} aria-hidden="true" />
                </ConsultationButton>
                <Link href="/kontak" className="button button--light">
                  Halaman Kontak
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="cta-panel__media cta-panel__media--small">
              <Photo
                src={editorialImages.kebayaDetail.src}
                alt={editorialImages.kebayaDetail.alt}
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
