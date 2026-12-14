"use client";

import { useState } from "react";
import { Clock, MessageCircle, Sparkles } from "lucide-react";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import type { ConsultationPrefill } from "@/lib/consultation";
import { getConsultationLabel, getConsultationTitle } from "@/lib/consultation";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";
import type { FormType } from "@/types/content";

const formTypes: FormType[] = [
  "makeup",
  "pengantin",
  "busana",
  "jahit",
  "wedding",
  "kelas",
];

type ConsultationSectionProps = {
  initialType?: FormType;
  initialPrefill?: ConsultationPrefill;
};

export function ConsultationSection({
  initialType = "wedding",
  initialPrefill,
}: ConsultationSectionProps) {
  const [activeType, setActiveType] = useState<FormType>(initialType);
  const prefill = activeType === initialType ? initialPrefill : undefined;

  return (
    <section className="section section--consultation" id="booking">
      <div className="container consultation-layout">
        <div className="consultation-layout__main">
          <div className="consultation-tabs" role="tablist" aria-label="Jenis konsultasi">
            {formTypes.map((type) => (
              <button
                key={type}
                type="button"
                role="tab"
                id={`tab-${type}`}
                aria-selected={activeType === type}
                aria-controls="consultation-panel"
                className={cn(
                  "consultation-tab",
                  activeType === type && "is-active",
                )}
                onClick={() => setActiveType(type)}
              >
                {getConsultationLabel(type)}
              </button>
            ))}
          </div>

          <div
            id="consultation-panel"
            role="tabpanel"
            aria-labelledby={`tab-${activeType}`}
            className="consultation-panel"
          >
            <div className="consultation-panel__header">
              <p className="eyebrow">Formulir Konsultasi</p>
              <h2>{getConsultationTitle(activeType)}</h2>
              <p>
                Isi detail acaramu, lalu periksa pesan yang sudah tersusun
                sebelum dikirim ke WhatsApp admin Dinar.
              </p>
            </div>
            <ConsultationForm
              key={activeType}
              type={activeType}
              prefill={prefill}
              idPrefix="kontak"
            />
          </div>
        </div>

        <aside className="consultation-layout__aside">
          <div className="consultation-note">
            <Sparkles size={22} strokeWidth={1.4} aria-hidden="true" />
            <h3>Bagaimana alurnya?</h3>
            <ol>
              <li>
                <span>01</span>
                Isi formulir sesuai layanan yang kamu butuhkan.
              </li>
              <li>
                <span>02</span>
                Periksa ringkasan dan kirim pesan lewat WhatsApp.
              </li>
              <li>
                <span>03</span>
                Admin mengonfirmasi jadwal, detail, dan harga akhir.
              </li>
            </ol>
          </div>

          <div className="consultation-note consultation-note--quiet">
            <Clock size={22} strokeWidth={1.4} aria-hidden="true" />
            <h3>Waktu respons</h3>
            <p>
              Konsultasi dijawab pada jam operasional. Untuk kebutuhan mendesak,
              sebutkan tanggal acara di pesan agar bisa diprioritaskan.
            </p>
          </div>

          <div className="consultation-note consultation-note--dark">
            <MessageCircle size={22} strokeWidth={1.4} aria-hidden="true" />
            <h3>Ingin langsung chat?</h3>
            <p>
              Kamu tetap bisa menghubungi WhatsApp Dinar tanpa mengisi formulir.
            </p>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link text-link--light"
            >
              Buka WhatsApp
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
