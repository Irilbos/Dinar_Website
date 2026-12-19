"use client";

import { deleteCmsRecord, duplicateCmsRecord } from "@/app/admin/(protected)/cms-actions";
import { AdminSubmitButton } from "@/components/admin/AdminFeedback";

export function RecordActions({ module, id }: { module: string; id: string }) {
  return (
    <div className="admin-record__actions">
      <form action={duplicateCmsRecord}>
        <input type="hidden" name="module" value={module} />
        <input type="hidden" name="id" value={id} />
        <AdminSubmitButton className="admin-button admin-button--secondary" pendingLabel="Menduplikasi...">Duplikat</AdminSubmitButton>
      </form>
      <form action={deleteCmsRecord} onSubmit={(event) => {
        if (!window.confirm("Hapus item ini? Tindakan ini tidak dapat dibatalkan.")) event.preventDefault();
      }}>
        <input type="hidden" name="module" value={module} />
        <input type="hidden" name="id" value={id} />
        <AdminSubmitButton className="admin-button admin-button--secondary admin-button--danger" pendingLabel="Menghapus...">Hapus</AdminSubmitButton>
      </form>
    </div>
  );
}
