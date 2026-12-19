import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { AboutPageEditor } from "@/components/admin/SiteSettingsEditors";

const fallbackStory = [
  "Dinar Weddover berangkat dari tata rias dan perancangan busana. Selama lebih dari 10 tahun mendampingi kebutuhan pernikahan, kami belajar bahwa setiap pasangan punya cara sendiri untuk merayakan hari pentingnya. Kami membantu menerjemahkan pilihan itu ke dalam rias, busana, dan detail acara.",
  "Dalam merancang kebaya, kami memperhatikan bentuk, bahan, ukuran, serta kenyamanan saat dikenakan. Untuk makeup pengantin, kami menyesuaikan tampilan dengan karakter, busana, dan pakem adat yang dipilih. Pengalaman akademik founder dalam bidang fashion juga menjadi dasar layanan konsultasi busana dan kelas privat.",
].join("\n\n");

const fallbackValues = [
  "Mengikuti perkembangan gaya — Kami mendiskusikan referensi makeup dan fashion yang sesuai dengan acara dan preferensimu.",
  "Memperhatikan karakter dan pakem — Detail rias dan busana disesuaikan dengan tradisi atau gaya yang kamu pilih.",
  "Membantu kebutuhan acara melalui satu jalur konsultasi — Mulai dari fitting kebaya dan penentuan look hingga rekomendasi vendor.",
];

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

export default async function AdminAboutPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; published?: string; unpublished?: string; error?: string }>;
}) {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: page, error }, { data: media, error: mediaError }, notice] = await Promise.all([
    supabase.from("pages").select("id, title, subtitle, content, status").eq("path", "/tentang-dinar/").single(),
    supabase.from("media").select("id, filename, bucket_id, storage_path").order("filename").limit(500),
    searchParams,
  ]);
  if (error || mediaError || !page) notFound();

  const about = asRecord(asRecord(page.content).about);
  const values = Array.isArray(about.values)
    ? about.values.filter((value): value is string => typeof value === "string")
    : fallbackValues;

  return (
    <AboutPageEditor
      page={{ id: page.id, title: page.title, subtitle: page.subtitle ?? "", status: page.status }}
      about={{
        heroTitle: typeof about.heroTitle === "string" ? about.heroTitle : "Kenali Dinar lebih dekat",
        story: typeof about.story === "string" ? about.story : fallbackStory,
        values,
        heroImageId: typeof about.heroImageId === "string" ? about.heroImageId : "",
        heroImage: typeof about.heroImage === "string" ? about.heroImage : "",
        heroImageAlt: typeof about.heroImageAlt === "string" ? about.heroImageAlt : "Dinar Weddover, wedding and kebaya atelier di Malang",
      }}
      media={media.map((item) => ({
        id: item.id,
        filename: item.filename,
        url: supabase.storage.from(item.bucket_id).getPublicUrl(item.storage_path).data.publicUrl,
      }))}
      notice={notice}
    />
  );
}
