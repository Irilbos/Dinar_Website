"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import {
  getConsultationTitle,
  type ConsultationPrefill,
} from "@/lib/consultation";
import type { FormType } from "@/types/content";

type OpenConsultation = (
  type: FormType,
  prefill?: ConsultationPrefill,
) => void;

type ConsultationContextValue = {
  openConsultation: OpenConsultation;
};

const ConsultationContext =
  createContext<ConsultationContextValue | null>(null);

export function useConsultation(): ConsultationContextValue | null {
  return useContext(ConsultationContext);
}

type Session = {
  type: FormType;
  prefill: ConsultationPrefill;
  key: number;
};

export function ConsultationProvider({
  children,
  whatsappNumber,
}: {
  children: ReactNode;
  whatsappNumber?: string;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const openConsultation = useCallback<OpenConsultation>((type, prefill = {}) => {
    setSession({ type, prefill, key: Date.now() });
  }, []);

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !session) return;

    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
    document.body.classList.add("is-locked");

    return () => {
      document.body.classList.remove("is-locked");
    };
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.scrollTop = 0;
  }, [session?.key, session]);

  return (
    <ConsultationContext.Provider value={{ openConsultation }}>
      {children}
      <dialog
        ref={dialogRef}
        className="consultation-dialog"
        aria-labelledby="consultation-dialog-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            close();
          }
        }}
        onClose={() => {
          setSession(null);
          document.body.classList.remove("is-locked");
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {session ? (
          <div className="consultation-dialog__panel">
            <div className="consultation-dialog__header">
              <div>
                <p className="eyebrow">Konsultasi Dinar</p>
                <h2
                  id="consultation-dialog-title"
                  className="consultation-dialog__title"
                >
                  {getConsultationTitle(session.type)}
                </h2>
              </div>
              <button
                type="button"
                className="consultation-dialog__close"
                aria-label="Tutup formulir konsultasi"
                onClick={close}
                autoFocus
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <ConsultationForm
              key={session.key}
              type={session.type}
              prefill={session.prefill}
              idPrefix="dialog"
              whatsappNumber={whatsappNumber}
            />
          </div>
        ) : null}
      </dialog>
    </ConsultationContext.Provider>
  );
}
