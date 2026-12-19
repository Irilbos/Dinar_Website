"use client";

import { useEffect } from "react";

export default function ProtectedAdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin request failed", error);
  }, [error]);

  return (
    <section className="admin-content admin-error" role="alert">
      <p className="admin-eyebrow">ADMINISTRATION</p>
      <h1 className="admin-page-title">Halaman gagal dimuat</h1>
      <p className="admin-page-description">
        Perubahan yang belum dikonfirmasi mungkin belum tersimpan. Muat ulang bagian ini untuk mencoba lagi.
      </p>
      <button className="admin-button admin-button--primary" type="button" onClick={reset}>
        Muat ulang halaman
      </button>
    </section>
  );
}
