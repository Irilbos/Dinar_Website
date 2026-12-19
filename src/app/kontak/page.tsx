import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { editorialImages } from "@/data/gallery";
import { getConsultationLabel } from "@/lib/consultation";
import { getPublicSite } from "@/lib/cms/public-site";
import { pageMetadata } from "@/lib/seo";
import type { FormType } from "@/types/content";
import { getPublishedPage } from "@/lib/cms/public-content";

const fallbackDescription = "Hubungi Dinar Weddover melalui WhatsApp untuk makeup pengantin, kebaya, busana, jahit, kelas, dan paket wedding di Malang.";

export async function generateMetadata() {
  const page = await getPublishedPage("/kontak/");
  return pageMetadata({
    title: page?.title ?? "Kontak Dinar Weddover Malang",
    description: page?.subtitle || fallbackDescription,
    path: "/kontak/",
  });
}

const contactTypes: FormType[] = [
  "wedding",
  "pengantin",
  "makeup",
  "busana",
  "jahit",
  "kelas",
];

export default async function ContactPage() {
  const [site, page] = await Promise.all([getPublicSite(), getPublishedPage("/kontak/")]);
  return (
    <>
      <PageHero
        eyebrow="Kontak Dinar"
        title={page?.title ? <>{page.title}</> : <>Kami mulai dari<br /><em>mendengarkan ceritamu.</em></>}
        description={page?.subtitle || "Tanyakan jadwal, ketersediaan busana, atau susun kebutuhan acara bersama admin Dinar Weddover melalui WhatsApp."}
        image={editorialImages.contactHero}
      >
        <ConsultationButton type="wedding" className="button button--solid">
          <MessageCircle size={17} aria-hidden="true" /> Chat WhatsApp
          <ArrowUpRight size={16} aria-hidden="true" />
        </ConsultationButton>
      </PageHero>

      <section className="section section--compact">
        <div className="container contact-grid">
          <Reveal className="contact-details">
            <p className="eyebrow">Informasi Atelier</p>
            <h2>Temukan Dinar di Malang.</h2>
            <ConsultationButton
              type="wedding"
              className="contact-detail"
              ariaLabel={`Chat WhatsApp Dinar Weddover di ${site.contact.waTampil}`}
            >
              <MessageCircle size={19} aria-hidden="true" />
              <span><small>WhatsApp</small>{site.contact.waTampil}</span>
            </ConsultationButton>
            <div className="contact-detail">
              <MapPin size={19} aria-hidden="true" />
              <span><small>Alamat</small>{site.contact.alamat}</span>
            </div>
            {site.contact.ig.map((account) => (
              <a
                key={account.url}
                href={account.url}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-detail"
              >
                <InstagramIcon size={19} />
                <span><small>Instagram</small>{account.label}</span>
              </a>
            ))}
            <div className="contact-note">
              <strong>Kunjungan dengan janji temu</strong>
              <p>Hubungi admin terlebih dahulu untuk memastikan jadwal studio dan kebutuhan fitting.</p>
            </div>
          </Reveal>

          <div className="contact-form-panel" id="booking">
            <p className="eyebrow">WhatsApp Dinar</p>
            <h2>Pilih yang ingin kamu tanyakan.</h2>
            <p>Pesan yang terbuka sudah mencantumkan layanan pilihanmu. Tambahkan tanggal acara atau detail kebutuhan sebelum mengirim.</p>
            <div className="contact-whatsapp-options">
              {contactTypes.map((type) => (
                <ConsultationButton
                  key={type}
                  type={type}
                  prefill={{ pilih: getConsultationLabel(type) }}
                  className="button button--outline"
                >
                  {getConsultationLabel(type)}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </ConsultationButton>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container booking-process">
          <p className="eyebrow">Alur Konsultasi</p>
          <h2>Dari pilihan layanan hingga konfirmasi admin.</h2>
          <ol>
            <li><strong>Pilih layanan atau produk.</strong> Nama paket atau kode koleksi dapat ikut terbawa ke pesan.</li>
            <li><strong>Periksa pesan WhatsApp.</strong> Tambahkan tanggal acara, lokasi, dan detail kebutuhanmu.</li>
            <li><strong>Kirim melalui WhatsApp.</strong> Admin mengecek jadwal, ketersediaan, ukuran, fitting, dan harga.</li>
            <li><strong>Konfirmasi pemesanan.</strong> Admin mengirim penawaran dan syarat pembayaran untuk disepakati.</li>
          </ol>
          <p>DP jahit 50%. Ketentuan reservasi makeup, sewa, dan wedding mengikuti penawaran masing-masing.</p>
        </div>
      </section>
    </>
  );
}
