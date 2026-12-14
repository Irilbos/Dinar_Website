import { MessageCircle } from "lucide-react";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export function WhatsAppFloat() {
  return (
    <a
      className="whatsapp-float"
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat WhatsApp Dinar Weddover di ${site.contact.waTampil}`}
    >
      <MessageCircle size={20} strokeWidth={1.8} aria-hidden="true" />
      <span>WhatsApp</span>
    </a>
  );
}
