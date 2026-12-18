import Link from "next/link";
import { Mail, MapPin, MessageCircle, Play } from "lucide-react";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import type { SiteContent } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export function SiteFooter({ site }: { site: SiteContent }) {
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.street}, ${site.city}, ${site.region}`,
  )}`;
  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <div className="site-footer__brand">
          <p className="site-footer__wordmark">
            Dinar <span>Weddover</span>
          </p>
          <p className="site-footer__tagline">{site.tagline}</p>
          <p className="site-footer__intro">
            Merias dan merancang busana untuk momen yang paling personal, dari
            Malang untuk cerita yang kamu rayakan.
          </p>
          <div className="site-footer__socials">
            {site.contact.ig.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer__social"
              >
                <InstagramIcon size={16} />
                {item.label}
              </a>
            ))}
            <a
              href={site.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer__social"
            >
              <Play size={16} aria-hidden="true" />
              YouTube
            </a>
          </div>
        </div>

        <div className="site-footer__column">
          <p className="site-footer__heading">Layanan</p>
          <ul className="site-footer__list">
            {site.footerServices.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__column">
          <p className="site-footer__heading">Kunjungi</p>
          <ul className="site-footer__list site-footer__list--contact">
            <li>
              <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                <MapPin size={16} aria-hidden="true" />
                <span>{site.contact.alamat}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.contact.email}`}>
                <Mail size={16} aria-hidden="true" />
                <span>{site.contact.email}</span>
              </a>
            </li>
            <li>
              <a
                href={whatsappLink(site.whatsappGreeting, site.contact.wa)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>{site.contact.waTampil}</span>
              </a>
            </li>
          </ul>
          <p className="site-footer__note">
            Kunjungan studio dengan janji temu agar waktu konsultasimu lebih
            tenang.
          </p>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <p>{site.copyright}</p>
        <p>
          {site.city} · {site.region}
        </p>
      </div>
    </footer>
  );
}
