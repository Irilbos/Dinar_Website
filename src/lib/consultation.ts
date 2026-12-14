import {
  kelas,
  makeupAcara,
  kebutuhan,
  pengantin,
  wisuda,
} from "@/data/services";
import { bundling, paketBusana, wedding } from "@/data/packages";
import { catalog } from "@/data/catalog";
import { looks } from "@/data/gallery";
import { isLive } from "@/lib/price";
import type { FormType } from "@/types/content";

export type ConsultationPrefill = {
  pilih?: string;
  kode?: string;
  jenis?: string;
  look?: string;
  tx?: string;
};

export type ConsultationValue = string | string[];
export type ConsultationValues = Record<string, ConsultationValue>;

export type ConsultationFieldType =
  | "text"
  | "date"
  | "time"
  | "number"
  | "select"
  | "textarea"
  | "checks";

export type ConsultationField = {
  name: string;
  label: string;
  type: ConsultationFieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
};

const liveCatalog = catalog.filter(isLive);

function catalogOptions(): string[] {
  return liveCatalog.map((item) => `${item.kode} – ${item.nama}`);
}

function packageOptions(): string[] {
  return [
    ...wedding.map((item) => `Paket ${item.nama}`),
    ...bundling.map((item) => `Paket ${item.nama}`),
    "Koordinasi Hari H",
    "Perencanaan Wedding Lengkap",
  ];
}

function makeupEventLabel(item: string): string {
  if (item === "Wisuda makeup saja") return "Makeup wisuda (makeup saja)";
  return item.toLowerCase().startsWith("makeup ")
    ? item
    : `Makeup ${item.toLowerCase()}`;
}

export function getConsultationTitle(type: FormType): string {
  switch (type) {
    case "makeup":
      return "Cek Jadwal Wisuda & Makeup Acara";
    case "pengantin":
      return "Cek Jadwal Makeup Pengantin";
    case "busana":
      return "Cek Busana";
    case "jahit":
      return "Estimasi Jahit & Payet";
    case "wedding":
      return "Susun Paket Wedding";
    case "kelas":
      return "Tanya Jadwal & Biaya Kelas";
  }
}

export function getConsultationLabel(type: FormType): string {
  switch (type) {
    case "makeup":
      return "Makeup Wisuda & Acara";
    case "pengantin":
      return "Makeup Pengantin";
    case "busana":
      return "Kebaya & Busana";
    case "jahit":
      return "Jahit & Payet";
    case "wedding":
      return "Paket Wedding";
    case "kelas":
      return "Kelas & Kursus";
  }
}

export function getConsultationFields(type: FormType): ConsultationField[] {
  const nama: ConsultationField = {
    name: "nama",
    label: "Nama",
    type: "text",
    required: true,
  };

  switch (type) {
    case "makeup":
      return [
        nama,
        {
          name: "paket",
          label: "Paket / layanan",
          type: "select",
          required: true,
          options: [
            ...wisuda.map((item) => `Paket Wisuda ${item.nama}`),
            ...makeupAcara.map(makeupEventLabel),
          ],
        },
        {
          name: "tanggal",
          label: "Tanggal acara",
          type: "date",
          required: true,
        },
        {
          name: "lokasi",
          label: "Lokasi",
          type: "text",
          required: true,
          placeholder: "Kota atau alamat lengkap",
        },
        {
          name: "jumlah",
          label: "Jumlah orang",
          type: "number",
          placeholder: "1",
        },
        {
          name: "jam",
          label: "Jam harus siap",
          type: "time",
          required: true,
        },
      ];
    case "pengantin":
      return [
        nama,
        {
          name: "paket",
          label: "Layanan",
          type: "select",
          required: true,
          options: [
            ...pengantin.map((item) => `${item.nama} by Owner`),
            "Belum tahu, mohon rekomendasi",
          ],
        },
        {
          name: "tanggal",
          label: "Tanggal acara",
          type: "date",
          required: true,
        },
        {
          name: "lokasi",
          label: "Lokasi",
          type: "text",
          required: true,
          placeholder: "Kota atau alamat lengkap",
        },
        {
          name: "sesi",
          label: "Sesi acara",
          type: "text",
          required: true,
          placeholder: "Contoh: akad, resepsi, atau keduanya",
        },
        {
          name: "jam",
          label: "Jam harus siap",
          type: "time",
          required: true,
        },
        {
          name: "look",
          label: "Look yang diinginkan",
          type: "select",
          options: [
            ...looks.map((item) => item.nama),
            "Belum tahu, mohon rekomendasi",
          ],
        },
      ];
    case "busana":
      return [
        nama,
        {
          name: "kode",
          label: "Kode koleksi / paket",
          type: "select",
          required: true,
          options: [
            ...catalogOptions(),
            ...paketBusana.map((item) => `Paket ${item.nama}`),
            "Belum menentukan kode",
          ],
        },
        {
          name: "tx",
          label: "Sewa atau beli",
          type: "select",
          required: true,
          options: [
            "Sewa koleksi",
            "Sewa baru",
            "Beli",
            "Jahit custom",
            "Belum tahu",
          ],
        },
        {
          name: "tanggal",
          label: "Tanggal acara",
          type: "date",
          required: true,
        },
        {
          name: "ukuran",
          label: "Ukuran perkiraan",
          type: "text",
          placeholder: "Contoh: S, M, L, atau lingkar dada",
        },
        {
          name: "fitting",
          label: "Kebutuhan fitting",
          type: "text",
          placeholder: "Kota, tanggal, atau catatan",
        },
      ];
    case "jahit":
      return [
        nama,
        {
          name: "jenis",
          label: "Jenis busana",
          type: "text",
          required: true,
          placeholder: "Contoh: kebaya wisuda, dress, atau kebaya pengantin",
        },
        {
          name: "kerja",
          label: "Jenis pengerjaan",
          type: "select",
          required: true,
          options: ["Jahit saja", "Jahit dengan payet"],
        },
        {
          name: "target",
          label: "Target selesai",
          type: "date",
          required: true,
        },
      ];
    case "wedding":
      return [
        nama,
        {
          name: "paket",
          label: "Paket",
          type: "select",
          required: true,
          options: ["Belum memilih paket", ...packageOptions()],
        },
        {
          name: "tanggal",
          label: "Tanggal atau bulan",
          type: "text",
          required: true,
          placeholder: "Contoh: 12 Desember 2026 atau Desember 2026",
        },
        {
          name: "lokasi",
          label: "Kota atau venue",
          type: "text",
          required: true,
        },
        {
          name: "rangkaian",
          label: "Rangkaian acara",
          type: "text",
          required: true,
          placeholder: "Contoh: akad dan resepsi",
        },
        {
          name: "tamu",
          label: "Perkiraan jumlah tamu",
          type: "number",
          required: true,
          placeholder: "Contoh: 300",
        },
        {
          name: "anggaran",
          label: "Kisaran anggaran",
          type: "text",
          placeholder: "Boleh dikosongkan",
        },
        {
          name: "butuh",
          label: "Daftar kebutuhan",
          type: "checks",
          options: kebutuhan,
        },
        {
          name: "lain",
          label: "Kebutuhan lain",
          type: "textarea",
          placeholder: "Tambahkan kebutuhan atau pertanyaan khusus",
        },
      ];
    case "kelas":
      return [
        nama,
        {
          name: "paket",
          label: "Kelas",
          type: "select",
          required: true,
          options: kelas,
        },
        {
          name: "kemampuan",
          label: "Kemampuan saat ini",
          type: "text",
          placeholder: "Contoh: pemula atau pernah belajar dasar",
        },
        {
          name: "topik",
          label: "Topik yang ingin dipelajari",
          type: "textarea",
        },
      ];
  }
}

export function createInitialValues(
  type: FormType,
  prefill: ConsultationPrefill = {},
): ConsultationValues {
  const values: ConsultationValues = {};

  for (const field of getConsultationFields(type)) {
    if (field.type === "checks") {
      values[field.name] = [];
    } else if (field.type === "select") {
      values[field.name] = field.options?.[0] ?? "";
    } else {
      values[field.name] = "";
    }
  }

  const validOption = (name: string, value: string): boolean => {
    const field = getConsultationFields(type).find(
      (item) => item.name === name,
    );
    return Boolean(field?.options?.includes(value));
  };

  if (prefill.pilih && ["makeup", "pengantin", "wedding", "kelas"].includes(type)) {
    if (validOption("paket", prefill.pilih)) values.paket = prefill.pilih;
  }

  if (type === "jahit" && prefill.jenis) values.jenis = prefill.jenis;

  if (type === "pengantin" && prefill.look && validOption("look", prefill.look)) {
    values.look = prefill.look;
  }

  if (type === "busana") {
    if (prefill.tx && validOption("tx", prefill.tx)) values.tx = prefill.tx;

    if (prefill.kode) {
      const kode = prefill.kode;
      const item = liveCatalog.find((entry) => entry.kode === kode);

      if (item) {
        values.kode = `${item.kode} – ${item.nama}`;
        if (item.transaksi === "beli") {
          values.tx = "Beli";
        } else if (item.transaksi === "sewabaru") {
          values.tx = "Sewa baru";
        } else if (item.transaksi === "custom") {
          values.tx = "Jahit custom";
        } else {
          values.tx = "Sewa koleksi";
        }
      } else if (paketBusana.some((item) => item.nama === kode)) {
        values.kode = `Paket ${kode}`;
        values.tx = /Baru|Baju/.test(kode) ? "Sewa baru" : "Sewa koleksi";
      } else {
        values.kode = "Belum menentukan kode";
        if (/Sewa Baru|Jahit Baru/i.test(kode)) values.tx = "Sewa baru";
      }
    }
  }

  return values;
}

const bulan = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function formatIndonesianDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const day = Number(match[3]);
  const month = bulan[Number(match[2]) - 1];
  return month ? `${day} ${month} ${match[1]}` : value;
}

function textValue(values: ConsultationValues, key: string): string {
  const value = values[key];
  if (Array.isArray(value)) return value.join(", ");
  return (value ?? "").trim();
}

function dateValue(values: ConsultationValues, key: string): string {
  return formatIndonesianDate(textValue(values, key));
}

function orEmpty(value: string): string {
  return value || "belum ditentukan";
}

function whatsappBrand(type: FormType): string {
  return type === "busana" || type === "jahit"
    ? "Dinar Kebaya"
    : "Dinar Weddover";
}

export function buildConsultationMessage(
  type: FormType,
  values: ConsultationValues,
): string {
  const greeting = `Halo ${whatsappBrand(type)},`;
  const parts: string[] = [];

  switch (type) {
    case "makeup": {
      const orang = textValue(values, "jumlah");
      parts.push(
        `saya ingin menanyakan jadwal makeup ${orEmpty(textValue(values, "paket"))} untuk ${orang ? `${orang} orang` : "acara saya"}.`,
        `Nama: ${orEmpty(textValue(values, "nama"))}`,
        `Tanggal: ${orEmpty(dateValue(values, "tanggal"))}`,
        `Lokasi: ${orEmpty(textValue(values, "lokasi"))}`,
        `Perlu siap pukul ${orEmpty(textValue(values, "jam"))}.`,
        "Apakah slotnya masih tersedia? Mohon informasi harga dan ketentuannya. Terima kasih.",
      );
      break;
    }
    case "pengantin": {
      parts.push(
        `saya ingin menanyakan jadwal layanan ${orEmpty(textValue(values, "paket"))} untuk acara pernikahan saya.`,
        `Nama: ${orEmpty(textValue(values, "nama"))}`,
        `Tanggal: ${orEmpty(dateValue(values, "tanggal"))}`,
        `Lokasi: ${orEmpty(textValue(values, "lokasi"))}`,
        `Sesi: ${orEmpty(textValue(values, "sesi"))}`,
        `Perlu siap pukul ${orEmpty(textValue(values, "jam"))}.`,
        `Look yang diinginkan: ${orEmpty(textValue(values, "look"))}.`,
        "Apakah slotnya masih tersedia? Mohon informasi harga dan ketentuannya. Terima kasih.",
      );
      break;
    }
    case "busana": {
      parts.push(
        `saya ingin menanyakan ${orEmpty(textValue(values, "kode"))} untuk ${orEmpty(textValue(values, "tx"))}.`,
        `Nama: ${orEmpty(textValue(values, "nama"))}`,
        `Tanggal acara: ${orEmpty(dateValue(values, "tanggal"))}`,
        `Ukuran perkiraan: ${orEmpty(textValue(values, "ukuran"))}`,
        `Kebutuhan fitting: ${orEmpty(textValue(values, "fitting"))}.`,
        "Mohon informasi ketersediaan, harga, dan ketentuannya. Terima kasih.",
      );
      break;
    }
    case "jahit": {
      parts.push(
        `saya ingin menanyakan estimasi ${orEmpty(textValue(values, "kerja"))} untuk ${orEmpty(textValue(values, "jenis"))}.`,
        `Nama: ${orEmpty(textValue(values, "nama"))}`,
        `Target selesai: ${orEmpty(dateValue(values, "target"))}.`,
        "Mohon informasi estimasi biaya dan waktu pengerjaannya. Terima kasih.",
      );
      break;
    }
    case "wedding": {
      parts.push(
        `saya ingin berkonsultasi tentang ${orEmpty(textValue(values, "paket"))} untuk ${orEmpty(textValue(values, "rangkaian"))}.`,
        `Nama: ${orEmpty(textValue(values, "nama"))}`,
        `Tanggal/bulan: ${orEmpty(textValue(values, "tanggal"))}`,
        `Kota/venue: ${orEmpty(textValue(values, "lokasi"))}`,
        `Perkiraan tamu: ${orEmpty(textValue(values, "tamu"))} orang.`,
        `Anggaran: ${orEmpty(textValue(values, "anggaran"))}.`,
        `Kebutuhan: ${orEmpty(textValue(values, "butuh"))}.`,
        `Kebutuhan lain: ${orEmpty(textValue(values, "lain"))}.`,
        "Mohon rekomendasi dan informasi penawarannya. Terima kasih.",
      );
      break;
    }
    case "kelas": {
      parts.push(
        `saya ingin menanyakan jadwal dan biaya ${orEmpty(textValue(values, "paket"))}.`,
        `Nama: ${orEmpty(textValue(values, "nama"))}`,
        `Kemampuan saat ini: ${orEmpty(textValue(values, "kemampuan"))}.`,
        `Topik yang ingin dipelajari: ${orEmpty(textValue(values, "topik"))}.`,
        "Terima kasih.",
      );
      break;
    }
  }

  return [greeting, ...parts].join("\n");
}

export function getSummaryRows(
  type: FormType,
  values: ConsultationValues,
): [string, string][] {
  return getConsultationFields(type)
    .map((field) => {
      const raw = values[field.name];
      const value = Array.isArray(raw)
        ? raw.join(", ")
        : field.type === "date"
          ? formatIndonesianDate((raw ?? "").trim())
          : (raw ?? "").trim();
      return [field.label, value] as [string, string];
    })
    .filter(([, value]) => value.length > 0);
}

export function consultationHref(
  type: FormType,
  prefill: ConsultationPrefill = {},
): string {
  const params = new URLSearchParams({ type });
  if (prefill.pilih) params.set("pilih", prefill.pilih);
  if (prefill.kode) params.set("kode", prefill.kode);
  if (prefill.jenis) params.set("jenis", prefill.jenis);
  if (prefill.look) params.set("look", prefill.look);
  if (prefill.tx) params.set("tx", prefill.tx);
  return `/kontak?${params.toString()}#booking`;
}

export function isFormType(value: string | undefined | null): value is FormType {
  return (
    value === "makeup" ||
    value === "pengantin" ||
    value === "busana" ||
    value === "jahit" ||
    value === "wedding" ||
    value === "kelas"
  );
}
