"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpenText,
  FileText,
  Home,
  Images,
  LayoutDashboard,
  ListChecks,
  MessageSquareQuote,
  Package,
  Scissors,
  Search,
  Settings2,
  Tags,
  UserRound,
  type LucideIcon,
} from "lucide-react";

const mainLinks = [
  { href: "/admin/homepage/", label: "Beranda", icon: Home },
  { href: "/admin/about/", label: "Tentang Dinar", icon: UserRound },
  { href: "/admin/services/", label: "Layanan", icon: Scissors },
  { href: "/admin/catalog/", label: "Katalog", icon: Package },
  { href: "/admin/packages/", label: "Paket Wedding", icon: Tags },
  { href: "/admin/pricing/", label: "Price List", icon: ListChecks },
  { href: "/admin/settings/", label: "Kontak", icon: MessageSquareQuote },
];

const toolLinks = [
  { href: "/admin/", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/pages/", label: "Halaman lain", icon: FileText },
  { href: "/admin/media/", label: "Pustaka media", icon: Images },
  { href: "/admin/testimonials/", label: "Testimoni", icon: MessageSquareQuote },
  { href: "/admin/navigation/", label: "Menu website", icon: Settings2 },
  { href: "/admin/seo/", label: "SEO & metadata", icon: Search },
  { href: "/admin/activity/", label: "Aktivitas", icon: Activity },
];

function active(pathname: string, href: string) {
  const target = href.replace(/\/$/, "") || "/";
  if (target === "/admin") return pathname === target;
  return pathname === target || pathname.startsWith(`${target}/`);
}

function AdminLink({
  href,
  label,
  icon: Icon,
  pathname,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  pathname: string;
}) {
  const isActive = active(pathname, href);
  return (
    <Link
      className={`admin-nav__item${isActive ? " admin-nav__item--active" : ""}`}
      href={href}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon size={17} aria-hidden="true" />
      {label}
    </Link>
  );
}

export function AdminNavigation({ locked = false }: { locked?: boolean }) {
  const pathname = usePathname();

  if (locked) {
    return (
      <nav className="admin-nav" aria-label="Navigasi keamanan akun">
        <AdminLink href="/admin/change-password/" label="Keamanan akun" icon={BookOpenText} pathname={pathname} />
      </nav>
    );
  }

  const toolsOpen = toolLinks.some((item) => active(pathname, item.href));
  return (
    <>
      <p className="admin-sidebar__label">EDIT WEBSITE</p>
      <nav className="admin-nav" aria-label="Halaman utama website">
        {mainLinks.map((item) => <AdminLink key={item.href} {...item} pathname={pathname} />)}
      </nav>
      <details className="admin-nav-tools" open={toolsOpen}>
        <summary>Pengelolaan lainnya</summary>
        <nav className="admin-nav" aria-label="Pengelolaan lainnya">
          {toolLinks.map((item) => <AdminLink key={item.href} {...item} pathname={pathname} />)}
        </nav>
      </details>
    </>
  );
}
