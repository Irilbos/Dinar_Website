import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { StructuredData } from "@/components/seo/StructuredData";
import { site } from "@/data/site";
import { getPublicSite } from "@/lib/cms/public-site";
import "./admin/admin.css";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const homeTitle =
  "Makeup Pengantin Malang, Kebaya & Wedding | Dinar Weddover";
const homeDescription = site.description;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: homeTitle,
    template: "%s | Dinar Weddover",
  },
  description: homeDescription,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: site.url },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: homeTitle,
    description: homeDescription,
    images: [
      {
        url: "/og/dinar-weddover.jpg",
        width: 1200,
        height: 630,
        alt: `${site.name} — ${site.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: ["/og/dinar-weddover.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#C9A969",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const publicSite = await getPublicSite();
  return (
    <html lang="id" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Lewati ke konten
        </a>
        <noscript>
          <style>{`#main .reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
        <SiteChrome
          header={<SiteHeader site={publicSite} />}
          footer={<SiteFooter site={publicSite} />}
          floatingAction={<WhatsAppFloat site={publicSite} />}
          structuredData={<StructuredData site={publicSite} />}
          whatsappNumber={publicSite.contact.wa}
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
