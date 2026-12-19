"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { LibraryBig, Upload } from "lucide-react";
import { registerUploadedMedia } from "@/app/admin/(protected)/cms-actions";
import { AdminNotice } from "@/components/admin/AdminFeedback";
import { Photo } from "@/components/ui/Photo";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

type MediaOption = { id: string; filename: string; url: string };

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Foto gagal diunggah. Coba lagi.";
}

export function MediaUploadPicker({
  name,
  label,
  media,
  value = "",
  imageUrl = "",
  emptyLabel = "Tidak ada foto",
}: {
  name: string;
  label: string;
  media: MediaOption[];
  value?: string;
  imageUrl?: string;
  emptyLabel?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<XMLHttpRequest | null>(null);
  const [options, setOptions] = useState(media);
  const [selectedId, setSelectedId] = useState(value);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"success" | "error">("success");
  const [previewUrl, setPreviewUrl] = useState(
    imageUrl || media.find((item) => item.id === value)?.url || "",
  );

  async function uploadFile(file: File) {
    setNotice("");
    setPreviewUrl("");
    if (!(new Set(["image/jpeg", "image/png", "image/webp"])).has(file.type)) {
      setNoticeTone("error");
      setNotice("Pilih JPG, PNG, atau WebP. Untuk SVG, gunakan Pustaka media agar file disanitasi.");
      return;
    }
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setNoticeTone("error");
      setNotice("Ukuran gambar harus di bawah 10 MB.");
      return;
    }

    setBusy(true);
    setProgress(0);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      if (!data.session) throw new Error("Sesi admin berakhir. Masuk kembali.");

      const safeName = file.name.normalize("NFKC").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(-120) || "image";
      const storagePath = `uploads/${crypto.randomUUID()}-${safeName}`;
      const encodedPath = storagePath.split("/").map(encodeURIComponent).join("/");
      const { url, publishableKey } = getSupabaseConfig();
      const xhr = new XMLHttpRequest();
      requestRef.current = xhr;
      await new Promise<void>((resolve, reject) => {
        xhr.open("POST", `${url}/storage/v1/object/dinar-media/${encodedPath}`);
        xhr.setRequestHeader("apikey", publishableKey);
        xhr.setRequestHeader("Authorization", `Bearer ${data.session!.access_token}`);
        xhr.setRequestHeader("Content-Type", file.type);
        xhr.setRequestHeader("cache-control", "max-age=31536000");
        xhr.setRequestHeader("x-upsert", "false");
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 90));
        };
        xhr.onload = () => {
          requestRef.current = null;
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
            return;
          }
          let message = `Supabase Storage menolak gambar (${xhr.status}).`;
          try {
            const response = JSON.parse(xhr.responseText) as { message?: string; error?: string };
            if (response.message || response.error) message += ` ${response.message ?? response.error}`;
          } catch {
            // Keep the readable status message when Storage returns non-JSON text.
          }
          reject(new Error(message));
        };
        xhr.onerror = () => {
          requestRef.current = null;
          reject(new Error("Koneksi ke penyimpanan gambar gagal. Periksa internet lalu coba lagi."));
        };
        xhr.onabort = () => {
          requestRef.current = null;
          reject(new Error("Unggah dibatalkan."));
        };
        xhr.send(file);
      });

      setProgress(95);
      const result = await registerUploadedMedia(storagePath, file.name, "", "");
      if (result.status === "duplicate") {
        const existing = options.find((item) => item.filename === result.filename);
        if (existing) {
          setSelectedId(existing.id);
          setPreviewUrl(existing.url);
        }
        setNoticeTone("success");
        setNotice(existing ? "Gambar ini sudah tersimpan; gambar tersebut dipilih." : "Gambar ini sudah ada. Buka Pustaka media untuk memilihnya.");
        setProgress(100);
        return;
      }

      const uploaded = { id: result.id, filename: file.name, url: result.url };
      setOptions((current) => [uploaded, ...current.filter((item) => item.id !== result.id)]);
      setSelectedId(result.id);
      setPreviewUrl(result.url);
      setProgress(100);
      setNoticeTone("success");
      setNotice("Gambar baru berhasil diunggah dan dipilih. Simpan perubahan untuk memasangnya.");
    } catch (error) {
      setNoticeTone("error");
      setNotice(errorMessage(error));
    } finally {
      requestRef.current = null;
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (file) void uploadFile(file);
  }

  function onMediaChange(id: string) {
    setSelectedId(id);
    setPreviewUrl(options.find((item) => item.id === id)?.url ?? imageUrl);
    setNotice("");
  }

  return (
    <div className="admin-image-picker">
      <div className="admin-image-picker__heading">
        <strong>{label}</strong>
        <span>Unggah gambar baru dari komputer atau pilih gambar yang sudah tersimpan.</span>
      </div>
      {previewUrl && (
        <Photo
          src={previewUrl}
          alt={`${label} yang dipilih`}
          ratio="16 / 10"
          className="admin-image-picker__preview"
          sizes="(min-width: 900px) 420px, 100vw"
        />
      )}
      <label className={`admin-device-upload${busy ? " is-busy" : ""}`}>
        <span className="admin-device-upload__icon"><Upload size={21} aria-hidden="true" /></span>
        <span className="admin-device-upload__copy">
          <strong>{busy ? "Sedang mengunggah gambar..." : "UPLOAD GAMBAR BARU DARI PERANGKAT"}</strong>
          <small>{busy ? "Tunggu sampai proses selesai." : "Klik area ini untuk membuka file di komputer atau ponsel. JPG, PNG, WebP · Maks. 10 MB."}</small>
        </span>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label={`Upload gambar baru dari perangkat untuk ${label}`}
          disabled={busy}
          onChange={onFileChange}
        />
      </label>
      {busy && <progress max={100} value={progress} aria-label="Progres unggah gambar" />}
      <AdminNotice message={notice} tone={noticeTone} />
      <label className="admin-field admin-image-picker__existing">
        <span><LibraryBig size={15} aria-hidden="true" /> Atau pilih dari Pustaka media</span>
        <select name={name} value={selectedId} onChange={(event) => onMediaChange(event.currentTarget.value)}>
          <option value="">{emptyLabel}</option>
          {options.map((item) => <option key={item.id} value={item.id}>{item.filename}</option>)}
        </select>
      </label>
      <Link className="admin-image-picker__library-link" href="/admin/media/">Buka Pustaka media lengkap</Link>
    </div>
  );
}
