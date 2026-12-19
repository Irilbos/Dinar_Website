import { ArrowUpRight } from "lucide-react";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import { getConsultationLabel } from "@/lib/consultation";
import type { FormType } from "@/types/content";

const contactTypes: FormType[] = [
  "wedding",
  "pengantin",
  "makeup",
  "busana",
  "jahit",
  "kelas",
];

export function ConsultationSection() {
  return (
    <section className="section section--consultation" id="booking">
      <div className="container">
        <div className="section-top">
          <div>
            <p className="eyebrow">Konsultasi melalui WhatsApp</p>
            <h2 className="section-title">Pilih kebutuhanmu, lalu chat admin.</h2>
            <p className="section-description">
              Pesan WhatsApp akan menyertakan layanan yang kamu pilih agar admin
              dapat membantu dengan konteks yang jelas.
            </p>
          </div>
        </div>
        <div className="home-services-grid">
          {contactTypes.map((type) => (
            <article className="home-service-card" key={type}>
              <h3>{getConsultationLabel(type)}</h3>
              <ConsultationButton
                type={type}
                className="text-link"
                prefill={{ pilih: getConsultationLabel(type) }}
              >
                Chat WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
              </ConsultationButton>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
