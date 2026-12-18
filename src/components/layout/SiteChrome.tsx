"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ConsultationProvider } from "@/components/forms/ConsultationProvider";

export function SiteChrome({
  children,
  header,
  footer,
  floatingAction,
  structuredData,
  whatsappNumber,
}: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  floatingAction: ReactNode;
  structuredData: ReactNode;
  whatsappNumber: string;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) return <main id="main">{children}</main>;

  return (
    <ConsultationProvider whatsappNumber={whatsappNumber}>
      {header}
      <main id="main">{children}</main>
      {footer}
      {floatingAction}
      {structuredData}
    </ConsultationProvider>
  );
}
