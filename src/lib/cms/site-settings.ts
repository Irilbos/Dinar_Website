import { z } from "zod";

export const safeWebsiteHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (href) => href.startsWith("/") || /^https:\/\//.test(href),
    "Tautan harus relatif atau menggunakan HTTPS.",
  );

export const siteValueSchema = z
  .object({
    name: z.string(),
    tagline: z.string(),
    description: z.string(),
    addressLine: z.string(),
    copyright: z.string(),
    whatsappGreeting: z.string().optional(),
    contact: z
      .object({
        wa: z.string(),
        waTampil: z.string(),
        email: z.string(),
        alamat: z.string(),
        ig: z.array(z.object({ label: z.string(), url: z.string() })),
      })
      .passthrough(),
    nav: z.array(
      z.object({
        label: z.string(),
        href: z.string(),
        children: z.array(z.object({ label: z.string(), href: z.string() })).optional(),
      }),
    ),
    testimonials: z.array(z.object({ name: z.string(), quote: z.string() })),
  })
  .passthrough();

export type SiteValue = z.infer<typeof siteValueSchema>;
