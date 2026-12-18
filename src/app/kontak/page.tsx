import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { editorialImages } from "@/data/gallery";
import { getPublicSite } from "@/lib/cms/public-site";
import { isFormType, type ConsultationPrefill } from "@/lib/consultation";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";
import type { FormType } from "@/types/content";

export const metadata = pageMetadata({
  title: "Kontak & Konsultasi Dinar Weddover Malang",
  description:
    "Hubungi Dinar Weddover untuk makeup pengantin, kebaya, busana, jahit, kelas, dan paket wedding di Malang.",
  path: "/kontak/",
});

const formTypes: { type: FormType; label: string }[] = [
  { type: "wedding", label: "Wedding" },
  { type: "pengantin", label: "Makeup Pengantin" },
  { type: "makeup", label: "Makeup Wisuda & Acara" },
  { type: "busana", label: "Kebaya & Busana" },
  { type: "jahit", label: "Jahit & Payet" },
  { type: "kelas", label: "Kelas & Kursus" },
];

type ContactPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const site = await getPublicSite();
  const params = await searchParams;
  const requestedType = Array.isArray(params.type) ? params.type[0] : params.type;
  const type = isFormType(requestedType) ? requestedType : "wedding";
  const value = (key: string) => {
    const item = params[key];
    return Array.isArray(item) ? item[0] : item;
  };
  const prefill: ConsultationPrefill = {
    pilih: value("pilih"),
    kode: value("kode"),
    jenis: value("jenis"),
    look: value("look"),
    tx: value("tx"),
  };

  return (
    <>
      <PageHero eyebrow="Kontak Dinar" title={<>Kami mulai dari<br /><em>mendengarkan ceritamu.</em></>} description="Tanyakan jadwal, ketersediaan busana, atau susun kebutuhan acara bersama admin Dinar Weddover." image={editorialImages.contactHero}>
        <a href={whatsappLink(site.whatsappGreeting, site.contact.wa)} target="_blank" rel="noopener noreferrer" className="button button--solid"><MessageCircle size={17} aria-hidden="true" /> Chat WhatsApp <ArrowUpRight size={16} aria-hidden="true" /></a>
      </PageHero>
      <section className="section section--compact">
        <div className="container contact-grid">
          <Reveal className="contact-details">
            <p className="eyebrow">Informasi Atelier</p>
            <h2>Temukan Dinar di Malang.</h2>
            <a href={whatsappLink(site.whatsappGreeting, site.contact.wa)} target="_blank" rel="noopener noreferrer" className="contact-detail"><MessageCircle size={19} aria-hidden="true" /><span><small>WhatsApp</small>{site.contact.waTampil}</span></a>
            <a href={`mailto:${site.contact.email}`} className="contact-detail"><Mail size={19} aria-hidden="true" /><span><small>Email</small>{site.contact.email}</span></a>
            <div className="contact-detail"><MapPin size={19} aria-hidden="true" /><span><small>Alamat</small>{site.contact.alamat}</span></div>
            {site.contact.ig.map((account) => <a key={account.url} href={account.url} target="_blank" rel="noopener noreferrer" className="contact-detail"><InstagramIcon size={19} /><span><small>Instagram</small>{account.label}</span></a>)}
            <div className="contact-note"><strong>Kunjungan dengan janji temu</strong><p>Hubungi admin terlebih dahulu untuk memastikan jadwal studio dan kebutuhan fitting.</p></div>
          </Reveal>
          <div className="contact-form-panel" id="booking">
            <p className="eyebrow">Formulir Konsultasi</p>
            <h2>Siapkan pesan untuk admin.</h2>
            <div className="contact-form-types" aria-label="Pilih jenis konsultasi">
              {formTypes.map((option) => (
                <Link key={option.type} href={`/kontak?type=${option.type}#booking`} className={option.type === type ? "is-active" : ""} aria-current={option.type === type ? "page" : undefined}>{option.label}</Link>
              ))}
            </div>
            <ConsultationForm
              key={type}
              type={type}
              prefill={prefill}
              idPrefix="contact"
              whatsappNumber={site.contact.wa}
            />
          </div>
        </div>
      </section>
      <section className="section section--cream">
        <div className="container booking-process">
          <p className="eyebrow">Alur Booking</p>
          <h2>Dari pilihan layanan hingga konfirmasi admin.</h2>
          <ol>
            <li>
              <strong>Pilih layanan atau produk.</strong> Nama paket atau kode
              koleksi dapat ikut terbawa ke pesan.
            </li>
            <li>
              <strong>Isi kebutuhan acara</strong> lalu periksa ringkasannya
              sebelum mengirim.
            </li>
            <li>
              <strong>Kirim melalui WhatsApp.</strong> Admin mengecek tanggal,
              ketersediaan MUA/vendor, stok, ukuran, fitting, dan harga.
            </li>
            <li>
              <strong>Konfirmasi pemesanan.</strong> Admin mengirim penawaran
              dan syarat pembayaran; pemesanan berlaku setelah disepakati dan
              dikonfirmasi admin.
            </li>
          </ol>
          <p>
            DP jahit 50%. Ketentuan reservasi makeup, sewa, dan wedding
            mengikuti penawaran masing-masing.
          </p>
        </div>
      </section>
      <section className="section section--cream">
        <div className="container contact-bottom">
          <h2>Lebih nyaman mengirim pesan langsung?</h2>
          <p>WhatsApp akan membuka percakapan ke nomor resmi Dinar Weddover.</p>
          <a href={whatsappLink(site.whatsappGreeting, site.contact.wa)} target="_blank" rel="noopener noreferrer" className="button button--solid"><MessageCircle size={17} aria-hidden="true" /> Hubungi {site.contact.waTampil}</a>
        </div>
      </section>
    </>
  );
}
