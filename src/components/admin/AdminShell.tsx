import Link from "next/link";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import type { AdminProfile } from "@/lib/supabase/auth";
import { logout } from "@/app/admin/(protected)/actions";
import { AdminSubmitButton } from "@/components/admin/AdminFeedback";
import { AdminNavigation } from "@/components/admin/AdminNavigation";

export function AdminShell({
  profile,
  children,
}: {
  profile: AdminProfile;
  children: ReactNode;
}) {
  const needsPasswordChange = profile.must_change_password;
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
        <AdminNavigation locked={needsPasswordChange} />
        <div className="admin-sidebar__bottom">
          <div className="admin-profile">
            <span className="admin-profile__avatar">
              {(profile.display_name || profile.username).slice(0, 1).toUpperCase()}
            </span>
            <span className="admin-profile__identity">
              <Link href="/admin/account/" aria-label="Pengaturan akun administrator">
                <strong>{profile.display_name || profile.username}</strong>
              </Link>
              <small>{profile.email}</small>
            </span>
          </div>
          <div className="admin-sidebar__account-links">
            <Link href="/admin/account/">Akun</Link>
            <Link href="/admin/change-password/">Ganti kata sandi</Link>
          </div>
          <form action={logout}>
            <AdminSubmitButton className="admin-logout" pendingLabel="Keluar...">
              <LogOut size={16} aria-hidden="true" />
              Keluar
            </AdminSubmitButton>
          </form>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <span>Administrasi website</span>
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
