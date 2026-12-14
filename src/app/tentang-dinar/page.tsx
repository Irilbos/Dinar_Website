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

export const metadata = pageMetadata({
  title: "Tentang Dinar – Perias & Perancang Kebaya di Malang",
  description:
    "Kenali Dinar Weddover, studio rias dan busana di Malang yang menyatukan makeup pengantin, kebaya, jahit custom, dan kebutuhan wedding dalam satu atelier.",
  path: "/tentang-dinar/",
});

const values = [
  {
    icon: Heart,
    title: "Dimulai dari cerita",
    body: "Karakter, busana, dan rangkaian acara menjadi dasar sebelum kami menentukan arah riasan. Look yang baik terasa milikmu, bukan sekadar mengikuti tren.",
  },
  {
    icon: Scissors,
    title: "Dikerjakan dengan detail",
    body: "Dari tekstur riasan hingga jatuhnya kebaya, detail kecil diperhatikan. Ukuran dan kebutuhan fitting dibicarakan sejak awal agar hasilnya lebih tenang.",
  },
  {
    icon: Sparkles,
    title: "Ditemani sampai hari H",
    body: "Konsultasi tidak berhenti di daftar harga. Kami membantu mengecek kecocokan paket, jadwal, dan hal-hal yang perlu disiapkan menjelang acara.",
  },
];

const steps = [
  {
    number: "01",
    title: "Ceritakan acaramu",
    body: "Mulai lewat WhatsApp atau formulir konsultasi. Sampaikan tanggal, lokasi, dan inspirasi yang sedang kamu kumpulkan.",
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

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Tentang Dinar"
        title={
          <>
            Riasan dan busana yang
            <br />
            tumbuh dari <em>cerita</em>.
          </>
        }
        description="Dinar Weddover adalah studio rias dan busana di Malang. Kami percaya penampilan terbaik bukan yang paling berbeda, tetapi yang paling terasa seperti dirimu."
        image={editorialImages.tentangHero}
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
            <p className="editorial-copy__text">
              Setiap orang datang dengan kebutuhan yang berbeda. Ada yang sudah
              membayangkan look tertentu, ada pula yang baru ingin bertanya.
              Keduanya diterima dengan cara yang sama: didengarkan lebih dulu,
              lalu dibantu menemukan pilihan yang paling masuk akal.
            </p>
            <p className="editorial-copy__text">
              Karena itu, Dinar Weddover tidak hanya menyiapkan riasan atau
              busana. Kami membantu menyusun urutan acara, mengecek kecocokan
              paket, dan memastikan hal-hal kecil tidak mengganggu ketenangan
              hari H.
            </p>
            <p className="editorial-copy__text">
              Dengan pengalaman lebih dari 10 tahun mendampingi kebutuhan
              pernikahan, Dinar memadukan tata rias dan perancangan busana.
              Latar akademik founder di bidang fashion juga menjadi dasar
              konsultasi busana dan kelas privat.
            </p>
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
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal
                  as="article"
                  key={value.title}
                  className="value-card"
                  delay={index * 80}
                >
                  <span className="value-card__icon">
                    <Icon size={24} strokeWidth={1.4} aria-hidden="true" />
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.body}</p>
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
