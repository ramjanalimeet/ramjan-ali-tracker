import type { Metadata } from "next";

export const SITE_URL = "https://ramjanaliakash.com";
export const SITE_NAME = "Ramjan Ali Akash";
export const EMAIL = "raakash.meet@gmail.com";
export const BOOKING_URL = "https://cal.com/ramjanalimeet/book-a-call";
export const BOOKING_ORIGIN = new URL(BOOKING_URL).origin;
/** Square headshot used in the contact bar and the Hire popup. */
/** The "A." mark, the same file as the favicon. */
export const LOGO = "/favicon.svg";
export const AVATAR = "/assets/ramjan-ali-avatar.webp";
export const PROFILE_IMAGE = {
  url: "/assets/ramjan-ali-akash-portrait.webp",
  width: 800,
  height: 864,
  alt: "Ramjan Ali Akash, Local SEO and AI visibility specialist in Dhaka, Bangladesh",
};
export const OG_ALT = "Ramjan Ali Akash, Local SEO and AI visibility specialist for local businesses";

export const SOCIAL = [
  { label: "YouTube", href: "https://www.youtube.com/@Ramjanali-Akash" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ramjanalimeet/" },
  { label: "Facebook", href: "https://www.facebook.com/RamjanaliMeet" },
  { label: "Instagram", href: "https://www.instagram.com/ramjanali_akash/" },
  { label: "Upwork", href: "https://www.upwork.com/freelancers/~019f566407000563f8" },
  { label: "Contra", href: "https://contra.com/ramjanaliakash/work" },
] as const;

const OG_IMAGE = { url: "/assets/og-image.png", width: 1200, height: 630, alt: OG_ALT };

type MetaInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: typeof OG_IMAGE;
  /** Render the page for visitors but keep it out of search results (links are still followed). */
  noindex?: boolean;
};

const BRAND_SUFFIX = " | Ramjan Ali Akash";

/** Keeps titles inside the ~60 characters Google shows by dropping the brand suffix when needed. */
export const fitTitle = (title: string) =>
  title.length > 60 && title.endsWith(BRAND_SUFFIX) ? title.slice(0, -BRAND_SUFFIX.length) : title;

/** Title, description, canonical, Open Graph and Twitter tags for one page. */
export function pageMeta({
  title: rawTitle,
  description,
  path,
  type = "website",
  image = OG_IMAGE,
  noindex = false,
}: MetaInput): Metadata {
  const title = fitTitle(rawTitle);
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type, siteName: SITE_NAME, title, description, url, locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export type FaqItem = { q: string; a: string };

export function faqSchema(items: readonly FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
