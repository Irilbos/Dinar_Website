import { MessageCircle } from "lucide-react";
import type { SiteContent } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export function WhatsAppFloat({ site }: { site: SiteContent }) {
  return (
    <a
      className="whatsapp-float"
      href={whatsappLink(site.whatsappGreeting, site.contact.wa)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat WhatsApp Dinar Weddover di ${site.contact.waTampil}`}
    >
      <MessageCircle size={20} strokeWidth={1.8} aria-hidden="true" />
    </a>
  );
}
