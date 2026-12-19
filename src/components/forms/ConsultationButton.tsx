"use client";

import type { ReactNode } from "react";
import { useWhatsAppNumber } from "@/components/forms/ConsultationProvider";
import { consultationHref, type ConsultationPrefill } from "@/lib/consultation";
import { cn } from "@/lib/utils";
import type { FormType } from "@/types/content";

type ConsultationButtonProps = {
  type: FormType;
  prefill?: ConsultationPrefill;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  onClick?: () => void;
};

export function ConsultationButton({
  type,
  prefill,
  children,
  className,
  ariaLabel,
  onClick,
}: ConsultationButtonProps) {
  const phoneNumber = useWhatsAppNumber();
  return (
    <a
      href={consultationHref(type, prefill, phoneNumber)}
      className={cn(className)}
      aria-label={ariaLabel}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
