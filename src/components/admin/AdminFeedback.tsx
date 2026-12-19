"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function AdminNotice({
  message,
  tone = "success",
}: {
  message: string;
  tone?: "success" | "error";
}) {
  if (!message) return null;
  return (
    <div className={`admin-toast admin-toast--${tone}`} role={tone === "error" ? "alert" : "status"}>
      <span>{message}</span>
    </div>
  );
}

export function AdminSubmitButton({
  children,
  pendingLabel = "Menyimpan...",
  className = "admin-button admin-button--primary",
}: {
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
