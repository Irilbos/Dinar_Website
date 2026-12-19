import { unstable_cache } from "next/cache";
import { site, type SiteContent } from "@/data/site";
import { siteValueSchema } from "@/lib/cms/site-settings";
import { createPublicClient } from "@/lib/supabase/public-client";

const readPublicSite = unstable_cache(
  async (): Promise<SiteContent> => {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    console.error("Supabase public settings are not configured; preserving local site settings.");
    return site;
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("published_site_settings")
    .select("value")
    .eq("setting_key", "site")
    .maybeSingle();

  if (error) {
    console.error(`Could not load published site settings; preserving local settings: ${error.message}`);
    return site;
  }
  if (!data) return site;

  const parsed = siteValueSchema.safeParse(data.value);
  if (!parsed.success) {
    console.error("Published site settings are invalid; preserving local settings.", parsed.error);
    return site;
  }

  return {
    ...site,
    name: parsed.data.name,
    tagline: parsed.data.tagline,
    description: parsed.data.description,
    addressLine: parsed.data.addressLine,
    copyright: parsed.data.copyright,
    whatsappGreeting: parsed.data.whatsappGreeting ?? site.whatsappGreeting,
    contact: {
      ...site.contact,
      ...parsed.data.contact,
    },
    nav: parsed.data.nav,
    testimonials: parsed.data.testimonials,
  };
  },
  ["published-site-settings-v1"],
  { revalidate: 300, tags: ["cms-site"] },
);

export function getPublicSite(): Promise<SiteContent> {
  return readPublicSite();
}
