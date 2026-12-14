import type { MetadataRoute } from "next";
import { site } from "@/data/site";

const pages = [
  { path: "/", priority: 1 },
  { path: "/layanan/makeup/", priority: 0.9 },
  { path: "/layanan/kebaya-busana/", priority: 0.9 },
  { path: "/katalog/", priority: 0.8 },
  { path: "/paket-wedding/", priority: 0.9 },
  { path: "/price-list/", priority: 0.8 },
  { path: "/tentang-dinar/", priority: 0.7 },
  { path: "/kontak/", priority: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return pages.map((page) => ({
    url: `${site.url}${page.path}`,
    lastModified,
    changeFrequency: "monthly",
    priority: page.priority,
  }));
}
