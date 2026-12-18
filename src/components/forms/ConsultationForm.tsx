"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  PencilLine,
} from "lucide-react";
import {
  buildConsultationMessage,
  createInitialValues,
  getConsultationFields,
  getSummaryRows,
  type ConsultationPrefill,
  type ConsultationValue,
  type ConsultationValues,
} from "@/lib/consultation";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";
import type { FormType } from "@/types/content";

type ConsultationFormProps = {
  type: FormType;
  prefill?: ConsultationPrefill;
  idPrefix?: string;
  className?: string;
  whatsappNumber?: string;
};

const wideFields = new Set([
  "paket",
  "lokasi",
  "sesi",
  "kode",
  "fitting",
  "jenis",
  "rangkaian",
  "kemampuan",
]);

export function ConsultationForm({
  type,
  prefill,
  idPrefix = "konsultasi",
  className,
  whatsappNumber,
}: ConsultationFormProps) {
  const fields = useMemo(() => getConsultationFields(type), [type]);
  const [values, setValues] = useState<ConsultationValues>(() =>
    createInitialValues(type, prefill),
  );
  const [invalidFields, setInvalidFields] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    message: string;
    rows: [string, string][];
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyFallback, setCopyFallback] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const messageRef = useRef<HTMLParagraphElement | null>(null);

  const fieldId = (name: string) => `${idPrefix}-${type}-${name}`;

  function setValue(name: string, value: ConsultationValue) {
    setValues((current) => ({ ...current, [name]: value }));
    if (invalidFields.includes(name)) {
      setInvalidFields((current) => current.filter((item) => item !== name));
    }
  }

  function toggleCheck(name: string, option: string) {
    const current = values[name];
    const list = Array.isArray(current) ? current : [];
    const next = list.includes(option)
      ? list.filter((item) => item !== option)
      : [...list, option];
    setValue(name, next);
  }

  function validate(): string[] {
    return fields
      .filter((field) => {
        const value = values[field.name];
        const text = Array.isArray(value)
          ? value.length > 0
          : String(value ?? "").trim();
        if (field.required && !text) return true;
        if (field.type === "number" && text && Number(value) <= 0) return true;
        return false;
      })
      .map((field) => field.name);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validate();

    if (invalid.length > 0) {
      setInvalidFields(invalid);
      const labels = fields
        .filter((field) => invalid.includes(field.name))
        .map((field) => field.label);
      setError(`Lengkapi dulu: ${labels.join(", ")}.`);
      requestAnimationFrame(() => {
        const first = invalid[0];
        const target = formRef.current?.querySelector<HTMLElement>(
          `[name="${first}"]`,
        );
        target?.focus();
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    setError(null);
    setInvalidFields([]);
    setCopied(false);
    setCopyFallback(false);
    setSummary({
      message: buildConsultationMessage(type, values),
      rows: getSummaryRows(type, values),
    });

    requestAnimationFrame(() => {
      summaryRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  async function copyMessage() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary.message);
      setCopied(true);
      setCopyFallback(false);
    } catch {
      const node = messageRef.current;
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setCopyFallback(true);
      setCopied(false);
    }
  }

  if (summary) {
    return (
      <div
        ref={summaryRef}
        className={cn("consultation-summary", className)}
        aria-live="polite"
      >
        <p className="eyebrow">Ringkasan Konsultasi</p>
        <h3 className="consultation-summary__title">
          Periksa pesan sebelum dikirim
        </h3>
        <p className="consultation-summary__intro">
          Nomor WhatsApp akan dibuka dengan pesan di bawah. Tekan kirim di
          WhatsApp agar admin Dinar menerimanya.
        </p>

        <dl className="consultation-summary__rows">
          {summary.rows.map(([label, value]) => (
            <div key={label} className="consultation-summary__row">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <p ref={messageRef} className="consultation-summary__message">
          {summary.message}
        </p>

        <div className="consultation-summary__actions">
          <a
            href={whatsappLink(summary.message, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="button button--solid"
          >
            <MessageCircle size={17} aria-hidden="true" />
            Kirim via WhatsApp
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="button button--outline"
            onClick={copyMessage}
          >
            {copied ? (
              <Check size={17} aria-hidden="true" />
            ) : (
              <Copy size={17} aria-hidden="true" />
            )}
            {copied ? "Tersalin" : "Salin pesan"}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setSummary(null);
              setCopied(false);
              setCopyFallback(false);
            }}
          >
            <PencilLine size={16} aria-hidden="true" />
            Ubah data
          </button>
        </div>

        {copyFallback ? (
          <p className="consultation-summary__note" role="status">
            Pesan sudah ditandai. Salin manual dengan Ctrl+C, lalu kirim ke{" "}
            <strong>0859-3313-3126</strong>.
          </p>
        ) : null}

        <p className="consultation-summary__note">
          Tanggal, ketersediaan, dan harga akhir dikonfirmasi admin. Jika
          WhatsApp tidak terbuka, kirim pesan yang tersalin ke{" "}
          <strong>0859-3313-3126</strong>.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      className={cn("consultation-form", className)}
      onSubmit={handleSubmit}
      noValidate
    >
      <p className="consultation-form__hint">
        Kolom bertanda <span aria-hidden="true">*</span> wajib diisi. Data hanya
        dipakai untuk menyiapkan pesan konsultasi.
      </p>

      <div className="consultation-form__fields">
        {fields.map((field) => {
          const id = fieldId(field.name);
          const value = values[field.name];
          const stringValue = Array.isArray(value) ? "" : String(value ?? "");
          const invalid = invalidFields.includes(field.name);
          const wide =
            field.type === "textarea" ||
            field.type === "checks" ||
            wideFields.has(field.name);
          const describedBy = invalid ? `${id}-error` : undefined;

          if (field.type === "checks") {
            const selected = Array.isArray(value) ? value : [];
            return (
              <fieldset
                key={field.name}
                className={cn("form-field", "form-field--wide", "form-field--checks")}
                aria-invalid={invalid || undefined}
              >
                <legend className="form-label">
                  {field.label}
                  {field.required ? (
                    <span className="form-required" aria-hidden="true">
                      *
                    </span>
                  ) : null}
                </legend>
                <div className="checkbox-grid">
                  {(field.options ?? []).map((option) => (
                    <label key={option} className="checkbox">
                      <input
                        type="checkbox"
                        name={field.name}
                        value={option}
                        checked={selected.includes(option)}
                        onChange={() => toggleCheck(field.name, option)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          }

          return (
            <div
              key={field.name}
              className={cn(
                "form-field",
                wide && "form-field--wide",
                invalid && "is-invalid",
              )}
            >
              <label htmlFor={id} className="form-label">
                {field.label}
                {field.required ? (
                  <span className="form-required" aria-hidden="true">
                    *
                  </span>
                ) : null}
              </label>

              {field.type === "select" ? (
                <div className="select-wrap">
                  <select
                    id={id}
                    name={field.name}
                    value={stringValue}
                    onChange={(event) =>
                      setValue(field.name, event.target.value)
                    }
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    aria-required={field.required}
                  >
                    {(field.options ?? []).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ) : field.type === "textarea" ? (
                <textarea
                  id={id}
                  name={field.name}
                  value={stringValue}
                  onChange={(event) =>
                    setValue(field.name, event.target.value)
                  }
                  placeholder={field.placeholder}
                  rows={3}
                  aria-invalid={invalid || undefined}
                  aria-describedby={describedBy}
                  aria-required={field.required}
                />
              ) : (
                <input
                  id={id}
                  name={field.name}
                  type={field.type}
                  value={stringValue}
                  onChange={(event) =>
                    setValue(field.name, event.target.value)
                  }
                  placeholder={field.placeholder}
                  min={field.type === "number" ? 1 : undefined}
                  inputMode={field.type === "number" ? "numeric" : undefined}
                  aria-invalid={invalid || undefined}
                  aria-describedby={describedBy}
                  aria-required={field.required}
                />
              )}

              {invalid ? (
                <p id={`${id}-error`} className="form-error">
                  Mohon lengkapi bagian ini.
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {error ? (
        <p className="form-error form-error--summary" role="alert">
          {error}
        </p>
      ) : null}

      <div className="consultation-form__footer">
        <button type="submit" className="button button--solid">
          Buat Ringkasan Pesan
        </button>
        <p>
          Belum perlu bayar apa pun. Admin akan mengonfirmasi ketersediaan
          jadwal terlebih dahulu.
        </p>
      </div>

      {type === "jahit" ? (
        <p className="consultation-form__photo-note">
          Foto referensi model atau detail payet dapat dikirim setelah WhatsApp
          terbuka.
        </p>
      ) : null}
    </form>
  );
}
