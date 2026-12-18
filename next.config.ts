import type { NextConfig } from "next";

const legacyRedirects = [
  { source: "/index.html", destination: "/", permanent: true },
  { source: "/tentang-dinar/index.html", destination: "/tentang-dinar/", permanent: true },
  { source: "/layanan/makeup/index.html", destination: "/layanan/makeup/", permanent: true },
  {
    source: "/layanan/kebaya-busana/index.html",
    destination: "/layanan/kebaya-busana/",
    permanent: true,
  },
  { source: "/katalog/index.html", destination: "/katalog/", permanent: true },
  { source: "/paket-wedding/index.html", destination: "/paket-wedding/", permanent: true },
  { source: "/price-list/index.html", destination: "/price-list/", permanent: true },
  { source: "/kontak/index.html", destination: "/kontak/", permanent: true },
];

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "11mb",
    },
  },
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return legacyRedirects;
  },
};

export default nextConfig;
