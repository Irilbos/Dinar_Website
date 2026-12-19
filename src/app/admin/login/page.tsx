import Link from "next/link";
import { AdminSubmitButton } from "@/components/admin/AdminFeedback";
import { login, requestPasswordReset } from "./actions";

const errorMessages: Record<string, string> = {
  credentials: "Email atau kata sandi tidak sesuai.",
  verification: "Sesi tidak dapat diverifikasi. Silakan coba lagi.",
  unauthorized: "Akun ini tidak memiliki akses administrator.",
  setup: "Akun admin belum siap. Periksa migrasi dan profil administrator.",
  reset: "Permintaan reset tidak dapat diproses.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="admin-auth">
      <section className="admin-auth__card" aria-labelledby="admin-login-title">
        <Link className="admin-auth__brand" href="/">
          <span className="admin-auth__monogram">D</span>
          <span>
            <strong>Dinar</strong>
            <small>WEDDOOVER · ADMIN</small>
          </span>
        </Link>
        <p className="admin-auth__eyebrow">RUANG ADMINISTRASI</p>
        <h1 id="admin-login-title">Selamat datang kembali.</h1>
        <p className="admin-auth__intro">
          Masuk untuk mengelola konten website Dinar Weddover.
        </p>

        {params.error && (
          <p className="admin-auth__message admin-auth__message--error" role="alert">
            {errorMessages[params.error] ?? errorMessages.credentials}
          </p>
        )}
        {params.sent && (
          <p className="admin-auth__message" role="status">
            Jika email terdaftar, tautan reset kata sandi akan dikirim.
          </p>
        )}

        <form action={login} className="admin-auth__form">
          <label>
            Email administrator
            <input
              autoComplete="username"
              name="email"
              type="email"
              required
              autoCapitalize="none"
            />
          </label>
          <label>
            Kata sandi
            <input
              autoComplete="current-password"
              name="password"
              type="password"
              required
            />
          </label>
          <AdminSubmitButton pendingLabel="Memeriksa akun...">Masuk ke dashboard</AdminSubmitButton>
        </form>

        <details className="admin-auth__reset">
          <summary>Lupa kata sandi?</summary>
          <form action={requestPasswordReset} className="admin-auth__form">
            <label>
              Email administrator
              <input name="email" type="email" required autoCapitalize="none" />
            </label>
            <AdminSubmitButton className="admin-button admin-button--secondary" pendingLabel="Mengirim...">Kirim tautan reset</AdminSubmitButton>
          </form>
        </details>
        <p className="admin-auth__footer">Akses terbatas untuk administrator.</p>
      </section>
    </div>
  );
}
