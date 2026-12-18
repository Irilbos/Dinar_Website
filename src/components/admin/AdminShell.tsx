import Link from "next/link";
import type { ReactNode } from "react";
import {
  Activity,
  FileText,
  Images,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquareQuote,
  Package,
  Scissors,
  Search,
  Settings,
  Settings2,
  Tags,
} from "lucide-react";
import type { AdminProfile } from "@/lib/supabase/auth";
import { logout } from "@/app/admin/(protected)/actions";

export function AdminShell({
  profile,
  children,
}: {
  profile: AdminProfile;
  children: ReactNode;
}) {
  const needsPasswordChange = profile.must_change_password;
  const modules = [
    { href: "/admin/pages/", label: "Pages", icon: FileText },
    { href: "/admin/homepage/", label: "Homepage Builder", icon: LayoutDashboard },
    { href: "/admin/media/", label: "Media Library", icon: Images },
    { href: "/admin/catalog/", label: "Catalog", icon: Package },
    { href: "/admin/services/", label: "Services", icon: Scissors },
    { href: "/admin/packages/", label: "Wedding Packages", icon: Tags },
    { href: "/admin/pricing/", label: "Price List", icon: ListChecks },
    { href: "/admin/testimonials/", label: "Testimonials", icon: MessageSquareQuote },
    { href: "/admin/navigation/", label: "Navigation Manager", icon: Settings2 },
    { href: "/admin/seo/", label: "SEO & Metadata", icon: Search },
    { href: "/admin/settings/", label: "Website Settings", icon: Settings },
    { href: "/admin/activity/", label: "Activity Log", icon: Activity },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-sidebar__brand" href="/admin/">
          <span className="admin-sidebar__monogram">D</span>
          <span>
            <strong>Dinar</strong>
            <small>WEDDOOVER · STUDIO</small>
          </span>
        </Link>
        <p className="admin-sidebar__label">WORKSPACE</p>
        <nav className="admin-nav" aria-label="Navigasi administrasi">
          <Link className="admin-nav__item admin-nav__item--active" href="/admin/">
            <LayoutDashboard size={17} aria-hidden="true" />
            Overview
          </Link>
          {!needsPasswordChange &&
            modules.map(({ href, label, icon: Icon }) => (
              <Link className="admin-nav__item" href={href} key={href}>
                <Icon size={17} aria-hidden="true" />
                {label}
              </Link>
            ))}
          {needsPasswordChange && (
            <Link className="admin-nav__item" href="/admin/change-password/">
              <Settings2 size={17} aria-hidden="true" />
              Keamanan akun
            </Link>
          )}
        </nav>
        <div className="admin-sidebar__bottom">
          <div className="admin-profile">
            <span className="admin-profile__avatar">
              {(profile.display_name || profile.username).slice(0, 1).toUpperCase()}
            </span>
            <span className="admin-profile__identity">
              <strong>{profile.display_name || profile.username}</strong>
              <small>{profile.email}</small>
            </span>
          </div>
          <form action={logout}>
            <button className="admin-logout" type="submit">
              <LogOut size={16} aria-hidden="true" />
              Keluar
            </button>
          </form>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <span>Administrasi</span>
          <span className="admin-topbar__status">
            <span aria-hidden="true" />
            Dinar Weddover
          </span>
        </header>
        {needsPasswordChange && (
          <div className="admin-security-notice" role="status">
            Ganti kata sandi sementara untuk membuka modul administrasi.
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
