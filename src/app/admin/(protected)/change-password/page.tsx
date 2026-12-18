import { changePassword } from "../actions";

export default async function ChangePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const messages: Record<string, string> = {
    invalid: "Masukkan kata sandi minimal 12 karakter.",
    mismatch: "Konfirmasi kata sandi tidak sama.",
    save: "Kata sandi tidak dapat disimpan. Coba lagi.",
  };

  return (
    <section className="admin-content admin-content--narrow">
      <p className="admin-eyebrow">KEAMANAN AKUN</p>
      <h1 className="admin-page-title">Buat kata sandi baru</h1>
      <p className="admin-page-description">
        Untuk keamanan, ubah kata sandi sementara sebelum mengelola website.
        Gunakan minimal 12 karakter.
      </p>
      {error && (
        <p className="admin-alert admin-alert--error" role="alert">
          {messages[error] ?? "Perubahan kata sandi gagal."}
        </p>
      )}
      <form className="admin-form-card" action={changePassword}>
        <label className="admin-field">
          Kata sandi baru
          <input
            type="password"
            name="password"
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            required
          />
        </label>
        <label className="admin-field">
          Ulangi kata sandi baru
          <input
            type="password"
            name="password_confirmation"
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            required
          />
        </label>
        <button className="admin-button admin-button--primary" type="submit">
          Simpan kata sandi
        </button>
      </form>
    </section>
  );
}
