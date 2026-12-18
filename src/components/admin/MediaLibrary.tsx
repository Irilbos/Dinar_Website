"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type DragEvent, type ChangeEvent } from "react";
import {
  deleteMedia,
  registerUploadedMedia,
  updateMediaMetadata,
  uploadSanitizedSvg,
} from "@/app/admin/(protected)/cms-actions";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

type MediaItem = {
  id: string;
  filename: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string;
  description: string;
  created_at: string;
  public_url: string;
  usage: { entity_type: string; label: string }[];
};

type UploadItem = {
  id: string;
  file: File;
  status: "queued" | "uploading" | "done" | "duplicate" | "error";
  progress: number;
  message?: string;
};

const maxFileSize = 10 * 1024 * 1024;
const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Unggah gagal. Coba lagi.";
}

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const filteredItems = useMemo(() => {
    const filtered = items.filter((item) => {
      const matchesName = item.filename.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === "all" || item.mime_type === typeFilter;
      return matchesName && matchesType;
    });
    return filtered.sort((left, right) =>
      sort === "name"
        ? left.filename.localeCompare(right.filename)
        : right.created_at.localeCompare(left.created_at),
    );
  }, [items, search, sort, typeFilter]);

  function addFiles(files: FileList | File[]) {
    const additions: UploadItem[] = Array.from(files).map((file) => {
      const invalid = !allowedTypes.has(file.type)
        ? "Format file tidak didukung."
        : file.size === 0 || file.size > maxFileSize
          ? "Ukuran file harus di bawah 10 MB."
          : undefined;
      return {
        id: crypto.randomUUID(),
        file,
        status: invalid ? "error" : "queued",
        progress: 0,
        message: invalid,
      };
    });
    setUploads((current) => [...current, ...additions]);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.files) addFiles(event.currentTarget.files);
    event.currentTarget.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
  }

  async function runUpload(item: UploadItem) {
    setNotice("");
    setUploads((current) =>
      current.map((upload) =>
        upload.id === item.id
          ? { ...upload, status: "uploading", progress: 0, message: undefined }
          : upload,
      ),
    );

    try {
      if (item.file.type === "image/svg+xml") {
        setUploads((current) =>
          current.map((upload) =>
            upload.id === item.id ? { ...upload, progress: 25 } : upload,
          ),
        );
        const formData = new FormData();
        formData.set("file", item.file);
        const result = await uploadSanitizedSvg(formData);
        setUploads((current) =>
          current.map((upload) =>
            upload.id === item.id
              ? {
                  ...upload,
                  progress: 100,
                  status: result.status === "duplicate" ? "duplicate" : "done",
                  message:
                    result.status === "duplicate"
                      ? `Duplikat dari ${result.filename}.`
                      : "SVG disanitasi dan tersimpan.",
                }
              : upload,
          ),
        );
        if (result.status === "saved") router.refresh();
        return;
      }

      const supabase = createClient();
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) throw new Error("Sesi admin berakhir. Masuk kembali.");

      const safeName = item.file.name
        .normalize("NFKC")
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(-120) || "image";
      const storagePath = `uploads/${crypto.randomUUID()}-${safeName}`;
      const encodedPath = storagePath
        .split("/")
        .map((part) => encodeURIComponent(part))
        .join("/");
      const { url, publishableKey } = getSupabaseConfig();
      const xhr = new XMLHttpRequest();
      await new Promise<void>((resolve, reject) => {
        xhr.open("POST", `${url}/storage/v1/object/dinar-media/${encodedPath}`);
        xhr.setRequestHeader("apikey", publishableKey);
        xhr.setRequestHeader(
          "Authorization",
          `Bearer ${sessionData.session!.access_token}`,
        );
        xhr.setRequestHeader("Content-Type", item.file.type);
        xhr.setRequestHeader("cache-control", "max-age=31536000");
        xhr.setRequestHeader("x-upsert", "false");
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 90);
            setUploads((current) =>
              current.map((upload) =>
                upload.id === item.id ? { ...upload, progress } : upload,
              ),
            );
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`Storage menolak file (${xhr.status}).`));
        };
        xhr.onerror = () => reject(new Error("Koneksi terputus saat mengunggah."));
        xhr.onabort = () => reject(new Error("Unggah dibatalkan."));
        xhr.send(item.file);
      });

      const result = await registerUploadedMedia(
        storagePath,
        item.file.name,
        "",
        "",
      );
      setUploads((current) =>
        current.map((upload) =>
          upload.id === item.id
            ? {
                ...upload,
                progress: 100,
                status: result.status === "duplicate" ? "duplicate" : "done",
                message:
                  result.status === "duplicate"
                    ? `Duplikat dari ${result.filename}.`
                    : "File berhasil disimpan.",
              }
            : upload,
        ),
      );
      if (result.status === "saved") router.refresh();
    } catch (error) {
      setUploads((current) =>
        current.map((upload) =>
          upload.id === item.id
            ? { ...upload, status: "error", message: errorText(error) }
            : upload,
        ),
      );
    }
  }

  async function uploadQueued() {
    setBusy(true);
    for (const item of uploads.filter((upload) => upload.status === "queued")) {
      await runUpload(item);
    }
    setBusy(false);
  }

  async function removeItem(item: MediaItem) {
    if (!window.confirm(`Hapus ${item.filename}? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }
    const formData = new FormData();
    formData.set("id", item.id);
    try {
      const result = await deleteMedia(formData);
      if (result.status === "in-use") {
        setNotice(`Tidak dapat menghapus; digunakan oleh ${result.usages.join(", ")}.`);
        return;
      }
      setNotice("");
      router.refresh();
    } catch (error) {
      setNotice(errorText(error));
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">ASSET MANAGEMENT</p>
          <h1 className="admin-page-title">Media Library</h1>
          <p className="admin-page-description">
            {items.length} file tersimpan di Supabase Storage.
          </p>
        </div>
        <button
          className="admin-button admin-button--primary"
          type="button"
          onClick={() => inputRef.current?.click()}
        >
          Pilih gambar
        </button>
      </div>

      <input
        ref={inputRef}
        className="admin-visually-hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        multiple
        onChange={onFileChange}
      />
      <div
        className="admin-upload-drop"
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
      >
        <strong>Tarik gambar ke sini</strong>
        <span>JPG, PNG, WebP, atau SVG aman · Maksimal 10 MB per file</span>
      </div>

      {uploads.length > 0 && (
        <section className="admin-upload-queue" aria-label="Antrean unggahan">
          <div className="admin-panel__heading">
            <div>
              <h2>Antrean unggahan</h2>
              <p>{uploads.filter((upload) => upload.status === "done").length} selesai</p>
            </div>
            <button
              className="admin-button admin-button--primary"
              type="button"
              disabled={busy || !uploads.some((upload) => upload.status === "queued")}
              onClick={uploadQueued}
            >
              {busy ? "Mengunggah..." : "Unggah semua"}
            </button>
          </div>
          {uploads.map((upload) => (
            <div className="admin-upload-row" key={upload.id}>
              <span>{upload.file.name}</span>
              <progress max={100} value={upload.progress} />
              <span>{upload.message ?? upload.status}</span>
              {upload.status === "error" && (
                <button
                  type="button"
                  className="admin-text-button"
                  disabled={busy}
                  onClick={() => runUpload(upload)}
                >
                  Coba lagi
                </button>
              )}
            </div>
          ))}
        </section>
      )}
      {notice && <p className="admin-alert admin-alert--error" role="alert">{notice}</p>}

      <div className="admin-media-toolbar">
        <input
          aria-label="Cari nama file"
          placeholder="Cari nama file..."
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
        <select
          aria-label="Filter tipe file"
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.currentTarget.value)}
        >
          <option value="all">Semua format</option>
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
          <option value="image/svg+xml">SVG</option>
        </select>
        <select aria-label="Urutkan media" value={sort} onChange={(event) => setSort(event.currentTarget.value)}>
          <option value="recent">Terbaru</option>
          <option value="name">Nama file</option>
        </select>
        <div className="admin-media-view">
          <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Grid</button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
        </div>
      </div>

      <div className={view === "grid" ? "admin-media-grid" : "admin-media-list"}>
        {filteredItems.map((item) => (
          <article className="admin-media-card" key={item.id}>
            <div className="admin-media-card__image">
              <Image
                src={item.public_url}
                alt={item.alt_text}
                width={320}
                height={220}
                unoptimized
              />
            </div>
            <strong title={item.filename}>{item.filename}</strong>
            <span>{item.width ?? "?"} × {item.height ?? "?"} px · {formatBytes(item.file_size)}</span>
            {item.usage.length > 0 && (
              <span className="admin-media-usage">
                Dipakai {item.usage.length} tempat: {item.usage.map((use) => use.label).join(", ")}
              </span>
            )}
            <form action={updateMediaMetadata} className="admin-media-edit">
              <input type="hidden" name="id" value={item.id} />
              <label>
                Alt text
                <input name="alt_text" defaultValue={item.alt_text} maxLength={500} />
              </label>
              <label>
                Deskripsi
                <input name="description" defaultValue={item.description} maxLength={500} />
              </label>
              <button className="admin-button admin-button--secondary" type="submit">Simpan detail</button>
            </form>
            <div className="admin-media-actions">
              <button
                type="button"
                className="admin-button admin-button--secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(item.public_url);
                    setNotice("URL media disalin.");
                  } catch {
                    setNotice("URL tidak dapat disalin. Salin dari alamat gambar secara manual.");
                  }
                }}
              >
                Salin URL
              </button>
              <button
                type="button"
                className="admin-button admin-button--secondary"
                disabled={item.usage.length > 0}
                onClick={() => removeItem(item)}
              >
                Hapus
              </button>
            </div>
          </article>
        ))}
        {filteredItems.length === 0 && (
          <p className="admin-empty">Tidak ada media yang sesuai dengan filter.</p>
        )}
      </div>
    </div>
  );
}
