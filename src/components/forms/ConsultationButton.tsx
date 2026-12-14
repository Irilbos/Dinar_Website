"use client";

import type { ReactNode } from "react";
import { useConsultation } from "@/components/forms/ConsultationProvider";
import {
  consultationHref,
  type ConsultationPrefill,
} from "@/lib/consultation";
import { cn } from "@/lib/utils";
import type { FormType } from "@/types/content";

type ConsultationButtonProps = {
  type: FormType;
  prefill?: ConsultationPrefill;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
};

export function ConsultationButton({
  type,
  prefill,
  children,
  className,
  ariaLabel,
}: ConsultationButtonProps) {
  const consultation = useConsultation();
  const href = consultationHref(type, prefill);

  return (
    <a
      href={href}
      className={cn(className)}
      aria-label={ariaLabel}
      onClick={(event) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }
        if (!consultation) return;
        event.preventDefault();
        consultation.openConsultation(type, prefill);
      }}
    >
      {children}
    </a>
  );
}
