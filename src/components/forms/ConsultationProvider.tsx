"use client";

import { createContext, useContext, type ReactNode } from "react";
import { site } from "@/data/site";

const WhatsAppContext = createContext(site.contact.wa);

export function useWhatsAppNumber() {
  return useContext(WhatsAppContext);
}

export function ConsultationProvider({
  children,
  whatsappNumber,
}: {
  children: ReactNode;
  whatsappNumber?: string;
}) {
  return (
    <WhatsAppContext.Provider value={whatsappNumber || site.contact.wa}>
      {children}
    </WhatsAppContext.Provider>
  );
}
