"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { AdminNotice } from "@/components/admin/AdminFeedback";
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
  status: "queued" | "uploading" | "registering" | "done" | "duplicate" | "error" | "cancelled";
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
  const activeRequests = useRef(new Map<string, XMLHttpRequest>());
  const cancelledUploads = useRef(new Set<string>());
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [savingMetadataId, setSavingMetadataId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [noticeTone, setNoticeTone] = useState<"success" | "error">("success");

  function notify(message: string, tone: "success" | "error" = "success") {
    setNoticeTone(tone);
    setNotice(message);
  }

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
  const pageSize = 48;
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const visibleItems = filteredItems.slice(page * pageSize, (page + 1) * pageSize);

  function addFiles(files: FileList | File[]) {
    if (files.length === 0) return;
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
    const readyCount = additions.filter((item) => item.status === "queued").length;
    const rejectedCount = additions.length - readyCount;
    if (rejectedCount > 0) {
      notify(`${readyCount} gambar siap diunggah; ${rejectedCount} file ditolak karena format atau ukurannya.`, "error");
    } else {
      notify(`${readyCount} gambar siap diunggah. Tekan “Unggah semua” untuk melanjutkan.`);
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.files) addFiles(event.currentTarget.files);
    event.currentTarget.value = "";
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
  }

  async function runUpload(item: UploadItem) {
    if (cancelledUploads.current.has(item.id)) {
      cancelledUploads.current.delete(item.id);
      return;
    }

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
        notify(result.status === "duplicate" ? `${item.file.name} sudah ada di pustaka media.` : `${item.file.name} berhasil diunggah.`);
        if (result.status === "saved") router.refresh();
        return;
      }

      const supabase = createClient();
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) throw new Error("Sesi admin berakhir. Masuk kembali.");
      if (cancelledUploads.current.has(item.id)) throw new Error("Unggah dibatalkan.");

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
      activeRequests.current.set(item.id, xhr);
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
          activeRequests.current.delete(item.id);
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`Storage menolak file (${xhr.status}).`));
        };
        xhr.onerror = () => {
          activeRequests.current.delete(item.id);
          reject(new Error("Koneksi terputus saat mengunggah."));
        };
        xhr.onabort = () => {
          activeRequests.current.delete(item.id);
          reject(new Error("Unggah dibatalkan."));
        };
        xhr.send(item.file);
      });

      setUploads((current) =>
        current.map((upload) =>
          upload.id === item.id
            ? { ...upload, status: "registering", progress: 95, message: "Mendaftarkan media..." }
            : upload,
        ),
      );
      const result = await registerUploadedMedia(
        storagePath,
        item.file.name,
        "",
        "",
      );
      cancelledUploads.current.delete(item.id);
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
      notify(result.status === "duplicate" ? `${item.file.name} sudah ada di pustaka media.` : `${item.file.name} berhasil diunggah.`);
      if (result.status === "saved") router.refresh();
    } catch (error) {
      const cancelled =
        cancelledUploads.current.has(item.id) || errorText(error) === "Unggah dibatalkan.";
      cancelledUploads.current.delete(item.id);
      setUploads((current) =>
        current.map((upload) =>
          upload.id === item.id
            ? { ...upload, status: cancelled ? "cancelled" : "error", message: cancelled ? "Unggah dibatalkan." : errorText(error) }
            : upload,
        ),
      );
      if (!cancelled) notify(errorText(error), "error");
    }
  }

  async function uploadQueued() {
    setBusy(true);
    for (const item of uploads.filter((upload) => upload.status === "queued")) {
      await runUpload(item);
    }
    setBusy(false);
  }

  function cancelUpload(id: string) {
    cancelledUploads.current.add(id);
    activeRequests.current.get(id)?.abort();
    setUploads((current) => current.map((upload) => upload.id === id && upload.status === "queued"
      ? { ...upload, status: "cancelled", message: "Unggah dibatalkan." }
      : upload));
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
        notify(`Tidak dapat menghapus; digunakan oleh ${result.usages.join(", ")}.`, "error");
        return;
      }
      notify("Media berhasil dihapus.");
      router.refresh();
    } catch (error) {
      notify(errorText(error), "error");
    }
  }

  async function saveMetadata(formData: FormData) {
    const id = String(formData.get("id") ?? "");
    setSavingMetadataId(id);
    try {
      await updateMediaMetadata(formData);
      notify("Detail media berhasil disimpan.");
      router.refresh();
    } catch (error) {
      notify(errorText(error), "error");
    } finally {
      setSavingMetadataId(null);
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">FOTO WEBSITE</p>
          <h1 className="admin-page-title">Pustaka media</h1>
          <p className="admin-page-description">
            {items.length} file tersimpan di Supabase Storage.
          </p>
        </div>
      </div>

      <label
        className="admin-upload-drop"
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
      >
        <Upload size={26} aria-hidden="true" />
        <strong>PILIH GAMBAR BARU DARI PERANGKAT</strong>
        <span>Klik di sini atau seret gambar ke area ini.</span>
        <small>JPG, PNG, WebP, atau SVG · Maks. 10 MB per file</small>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          multiple
          aria-label="Pilih gambar baru dari perangkat"
          onChange={onFileChange}
        />
      </label>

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
              {(upload.status === "queued" || (upload.status === "uploading" && upload.file.type !== "image/svg+xml")) && (
                <button type="button" className="admin-text-button" onClick={() => cancelUpload(upload.id)}>
                  Batalkan
                </button>
              )}
              {upload.status === "cancelled" && (
                <button type="button" className="admin-text-button" disabled={busy} onClick={() => {
                  cancelledUploads.current.delete(upload.id);
                  setUploads((current) => current.map((entry) => entry.id === upload.id ? { ...entry, status: "queued", message: undefined } : entry));
                }}>
                  Ulangi
                </button>
              )}
            </div>
          ))}
        </section>
      )}
      <AdminNotice message={notice} tone={noticeTone} />

      <div className="admin-media-toolbar">
        <input
          aria-label="Cari nama file"
          placeholder="Cari nama file..."
          value={search}
          onChange={(event) => { setSearch(event.currentTarget.value); setPage(0); }}
        />
        <select
          aria-label="Filter tipe file"
          value={typeFilter}
          onChange={(event) => { setTypeFilter(event.currentTarget.value); setPage(0); }}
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
        {visibleItems.map((item) => (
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
            <form action={saveMetadata} className="admin-media-edit">
              <input type="hidden" name="id" value={item.id} />
              <label>
                Alt text
                <input name="alt_text" defaultValue={item.alt_text} maxLength={500} />
              </label>
              <label>
                Deskripsi
                <input name="description" defaultValue={item.description} maxLength={500} />
              </label>
              <button className="admin-button admin-button--secondary" type="submit" disabled={savingMetadataId === item.id}>
                {savingMetadataId === item.id ? "Menyimpan..." : "Simpan detail"}
              </button>
            </form>
            <div className="admin-media-actions">
              <button
                type="button"
                className="admin-button admin-button--secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(item.public_url);
                    notify("URL media disalin.");
                  } catch {
                    notify("URL tidak dapat disalin. Salin dari alamat gambar secara manual.", "error");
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
      {filteredItems.length > pageSize && (
        <div className="admin-pagination" aria-label="Halaman media">
          <span>{page + 1} / {pageCount} · {filteredItems.length} file</span>
          <button type="button" className="admin-button admin-button--secondary" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>Sebelumnya</button>
          <button type="button" className="admin-button admin-button--secondary" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => current + 1)}>Berikutnya</button>
        </div>
      )}
    </div>
  );
}
