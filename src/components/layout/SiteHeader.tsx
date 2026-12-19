"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { ConsultationButton } from "@/components/forms/ConsultationButton";
import type { SiteContent } from "@/data/site";
import { cn, isActivePath } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";

export function SiteHeader({ site }: { site: SiteContent }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("is-locked", mobileOpen);
    return () => document.body.classList.remove("is-locked");
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    if (!servicesOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!navRef.current?.contains(event.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [servicesOpen]);

  return (
    <header
      className={cn(
        "site-header",
        pathname === "/" && "site-header--overlay",
        scrolled && "is-scrolled",
      )}
    >
      <div className="container site-header__inner">
        <Link href="/" className="brand" aria-label="Dinar Weddover, beranda">
          <span className="brand__mark" aria-hidden="true">
            D
          </span>
          <span className="brand__text">
            <span className="brand__name">Dinar</span>
            <span className="brand__sub">Wedding &amp; Kebaya</span>
          </span>
        </Link>

        <nav
          ref={navRef}
          className="desktop-nav"
          aria-label="Navigasi utama"
        >
          {site.nav.map((item) =>
            item.children?.length ? (
              <div
                key={item.label}
                className={cn(
                  "nav-services",
                  isActivePath(pathname, item.href) && "is-active",
                )}
                onMouseEnter={() => setServicesOpen(true)}
                onMouseLeave={() => setServicesOpen(false)}
              >
                <Link href={item.href} className="nav-link">
                  {item.label}
                </Link>
                <button
                  type="button"
                  className="nav-services__toggle"
                  aria-label="Buka submenu Layanan"
                  aria-expanded={servicesOpen}
                  onClick={() => setServicesOpen((value) => !value)}
                >
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
                {servicesOpen ? (
                  <div className="nav-dropdown">
                    <p className="nav-dropdown__label">Layanan Dinar</p>
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "nav-dropdown__link",
                          isActivePath(pathname, child.href) && "is-active",
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "nav-link",
                  isActivePath(pathname, item.href) && "is-active",
                )}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="site-header__actions">
          <a
            className="header-instagram"
            href={site.contact.ig[0].url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Dinar Weddover"
          >
            <InstagramIcon size={20} />
          </a>
          <ConsultationButton
            type="wedding"
            className="button button--solid header-cta"
            onClick={() => setMobileOpen(false)}
          >
            Konsultasi
          </ConsultationButton>
          <button
            type="button"
            className="menu-button"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <button
        type="button"
        className="mobile-nav__backdrop"
        aria-label="Tutup menu"
        tabIndex={-1}
        hidden={!mobileOpen}
        onClick={() => setMobileOpen(false)}
      />

      <div
        id="mobile-navigation"
        className={cn("mobile-nav", mobileOpen && "is-open")}
        hidden={!mobileOpen}
      >
        <nav className="container mobile-nav__inner" aria-label="Navigasi seluler">
          {site.nav.map((item) => (
            <div key={item.label} className="mobile-nav__group">
              <Link
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "mobile-nav__link",
                  isActivePath(pathname, item.href) && "is-active",
                )}
              >
                {item.label}
              </Link>
              {item.children?.length ? (
                <div className="mobile-nav__children">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "mobile-nav__child",
                        isActivePath(pathname, child.href) && "is-active",
                      )}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          <div className="mobile-nav__actions">
            <ConsultationButton
              type="wedding"
              className="button button--solid"
              onClick={() => setMobileOpen(false)}
            >
              Konsultasi Sekarang
            </ConsultationButton>
            <a
              href={whatsappLink(site.whatsappGreeting, site.contact.wa)}
              target="_blank"
              rel="noopener noreferrer"
              className="button button--ghost"
              onClick={() => setMobileOpen(false)}
            >
              Chat WhatsApp
            </a>
          </div>
          <p className="mobile-nav__meta">
            {site.contact.waTampil} · {site.city}, {site.region}
          </p>
        </nav>
      </div>
    </header>
  );
}
