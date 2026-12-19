import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { saveAdminProfile } from "../actions";
import { AdminNotice, AdminSubmitButton } from "@/components/admin/AdminFeedback";

export default async function AdminAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [profile, params] = await Promise.all([requireAdmin({ allowPasswordChange: true }), searchParams]);

  return (
    <section className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">ADMINISTRATOR</p>
          <h1 className="admin-page-title">Pengaturan akun</h1>
          <p className="admin-page-description">Kelola nama tampilan dan identitas akun admin.</p>
        </div>
      </div>
      <AdminNotice
        message={params.saved ? "Pengaturan akun tersimpan." : params.error ? (params.error === "invalid" ? "Nama atau username tidak valid." : "Pengaturan akun gagal disimpan. Periksa username dan coba lagi.") : ""}
        tone={params.error ? "error" : "success"}
      />
      <form className="admin-form-card" action={saveAdminProfile}>
        <div className="admin-form-grid">
          <label className="admin-field">
            Nama tampilan
            <input name="display_name" defaultValue={profile.display_name} required maxLength={120} />
          </label>
          <label className="admin-field">
            Username
            <input name="username" defaultValue={profile.username} required minLength={3} maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,39}" />
          </label>
          <label className="admin-field">
            Email akun
            <input type="email" value={profile.email} readOnly />
          </label>
        </div>
        <div className="admin-form-actions">
          <AdminSubmitButton>Simpan profil</AdminSubmitButton>
          <Link className="admin-button admin-button--secondary" href="/admin/change-password/">Ganti kata sandi</Link>
        </div>
      </form>
    </section>
  );
}
