import type { SiteContent } from "@/data/site";

export function StructuredData({ site }: { site: SiteContent }) {
  const business = {
    "@context": "https://schema.org",
    "@type": ["BeautySalon", "LocalBusiness"],
    "@id": `${site.url}/#business`,
    name: site.name,
    alternateName: "Dinar Kebaya",
    description: site.description,
    url: site.url,
    telephone: `+${site.contact.wa}`,
    email: site.contact.email,
    image: `${site.url}/images/karya-06.jpg`,
    logo: `${site.url}/icon.svg`,
    priceRange: "Rp",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.street,
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: site.countryCode,
    },
    areaServed: {
      "@type": "City",
      name: site.city,
    },
    sameAs: site.contact.ig.map((item) => item.url),
    knowsAbout: [
      "Makeup pengantin",
      "Makeup wisuda",
      "Sewa kebaya",
      "Jahit kebaya",
      "Paket wedding",
    ],
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.name,
    description: site.description,
    inLanguage: "id-ID",
    publisher: { "@id": `${site.url}/#business` },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify([business, website]),
      }}
    />
  );
}
