import { site } from "@/data/site";
import type { FormType } from "@/types/content";

export function whatsappLink(
  message = site.whatsappGreeting,
  phoneNumber = site.contact.wa,
): string {
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
}

export function bookingGreeting(
  type: FormType,
  target?: string,
): string {
  const brand =
    type === "busana" || type === "jahit" ? "Dinar Kebaya" : "Dinar Weddover";
  return `Halo ${brand}, saya ingin bertanya tentang ${target ?? "layanan Dinar"}.`;
}
