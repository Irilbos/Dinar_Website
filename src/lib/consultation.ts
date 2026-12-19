import type { FormType } from "@/types/content";
import { whatsappLink } from "@/lib/whatsapp";

export type ConsultationPrefill = {
  pilih?: string;
  kode?: string;
  jenis?: string;
  look?: string;
  tx?: string;
};

const categoryLabels: Record<FormType, string> = {
  wedding: "Paket Wedding",
  pengantin: "Make Up Pengantin",
  makeup: "Make Up Wisuda atau Acara",
  busana: "Kebaya dan Busana",
  jahit: "Jahit dan Payet",
  kelas: "Kelas Privat",
};

export function getConsultationLabel(type: FormType) {
  return categoryLabels[type];
}

export function consultationHref(
  type: FormType,
  prefill: ConsultationPrefill = {},
  phoneNumber?: string,
) {
  const lines = [
    `Halo Dinar Weddover, saya ingin bertanya tentang ${categoryLabels[type]}.`,
  ];
  if (prefill.pilih) lines.push(`Pilihan: ${prefill.pilih}`);
  if (prefill.kode) lines.push(`Kode koleksi: ${prefill.kode}`);
  if (prefill.jenis) lines.push(`Jenis: ${prefill.jenis}`);
  if (prefill.look) lines.push(`Look: ${prefill.look}`);
  if (prefill.tx) lines.push(`Kebutuhan: ${prefill.tx}`);
  return whatsappLink(lines.join("\n"), phoneNumber);
}
