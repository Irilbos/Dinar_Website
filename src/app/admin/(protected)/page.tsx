import Link from "next/link";
import {
  ArrowUpRight,
  FileText,
  Image,
  Package,
  Scissors,
  type LucideIcon,
} from "lucide-react";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { AdminNotice } from "@/components/admin/AdminFeedback";

type CountResult = { count: number | null; error: { message: string } | null };

function StatCard({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  href: string;
}) {
  return (
    <Link className="admin-stat" href={href}>
      <span className="admin-stat__icon"><Icon size={18} aria-hidden="true" /></span>
      <span className="admin-stat__label">{label}</span>
      <strong>{value.toLocaleString("id-ID")}</strong>
      <ArrowUpRight className="admin-stat__arrow" size={16} aria-hidden="true" />
    </Link>
  );
}

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ passwordChanged?: string }>;
}) {
  const [profile, params] = await Promise.all([requireAdmin(), searchParams]);
  const supabase = await createClient();
  const [publishedPages, drafts, catalog, media, services, packages, activity] =
    await Promise.all([
      supabase.from("pages").select("id", { count: "exact", head: true }).eq("status", "published"),
      supabase.from("pages").select("id", { count: "exact", head: true }).eq("status", "draft"),
      supabase.from("catalog_items").select("id", { count: "exact", head: true }),
      supabase.from("media").select("id", { count: "exact", head: true }),
      supabase.from("services").select("id", { count: "exact", head: true }),
      supabase.from("wedding_packages").select("id", { count: "exact", head: true }),
      supabase
        .from("activity_logs")
        .select("id, action, entity_type, created_at, details")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

  const results: CountResult[] = [
    publishedPages,
    drafts,
    catalog,
    media,
    services,
    packages,
  ];
  const failedQuery = results.find((result) => result.error);
  if (failedQuery?.error) {
    throw new Error(`Dashboard data could not be loaded: ${failedQuery.error.message}`);
  }
  if (activity.error) {
    throw new Error(`Recent activity could not be loaded: ${activity.error.message}`);
  }

  const stats = [
    { label: "Halaman terbit", value: publishedPages.count ?? 0, icon: FileText, href: "/admin/pages/" },
    { label: "Draft halaman", value: drafts.count ?? 0, icon: FileText, href: "/admin/pages/" },
    { label: "Item katalog", value: catalog.count ?? 0, icon: Package, href: "/admin/catalog/" },
    { label: "Media", value: media.count ?? 0, icon: Image, href: "/admin/media/" },
    { label: "Layanan", value: services.count ?? 0, icon: Scissors, href: "/admin/services/" },
    { label: "Paket wedding", value: packages.count ?? 0, icon: Package, href: "/admin/packages/" },
  ];

  return (
    <section className="admin-content">
      <AdminNotice message={params.passwordChanged ? "Kata sandi berhasil diperbarui." : ""} />
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">OVERVIEW</p>
          <h1 className="admin-page-title">
            Selamat datang, {profile.display_name || profile.username}.
          </h1>
          <p className="admin-page-description">
            Ringkasan konten dan aktivitas website Dinar Weddover.
          </p>
        </div>
        <Link className="admin-button admin-button--secondary" href="/" target="_blank">
          Lihat website <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="admin-stats-grid">
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </div>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>Aktivitas terbaru</h2>
            <p>Perubahan dan publikasi terakhir.</p>
          </div>
          <Link href="/admin/activity/" className="admin-text-link">
            Lihat aktivitas
          </Link>
        </div>
        {activity.data.length === 0 ? (
          <div className="admin-empty">
            <p>Belum ada aktivitas tercatat.</p>
          </div>
        ) : (
          <ul className="admin-activity-list">
            {activity.data.map((item) => (
              <li key={item.id}>
                <span className="admin-activity-list__mark" aria-hidden="true" />
                <div>
                  <strong>{item.action.replaceAll("_", " ")}</strong>
                  <span>{item.entity_type || "Website"}</span>
                </div>
                <time dateTime={item.created_at}>
                  {new Intl.DateTimeFormat("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  }).format(new Date(item.created_at))}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
