import { CASE_OVERVIEWS, caseOverviewCover, caseOverviewPath } from "./case-overviews";
import { CASE_STUDIES } from "./case-studies";
import { ELITE_SEPTIC_METRICS, ELITE_SEPTIC_PATH, ELITE_SEPTIC_WEBSITE } from "./elite-septic";

export type Project = {
  name: string;
  category: string;
  /** Screenshot of the site, 960 × 540. */
  cover: string;
  alt: string;
  summary: string;
  website: string;
  href: string;
};

/** A full case study: a real photo and measured results, first number shown largest. */
export type FeaturedProject = Project & {
  photo: { src: string; alt: string };
  highlights: { value: string; label: string }[];
};

const OVERVIEW_THUMBNAILS: Readonly<Record<string, string>> = {
  "legacy-of-the-heart": "Legacy of the Heart homepage featuring its jewelry collections",
  aidfast: "AidFast homepage with healthcare directory categories and a Bangla app banner",
  shopilier: "Shopilier homepage introducing its online store builder",
  "a2-auto-care": "A2 Auto Care homepage advertising Edinburgh mobile detailing and ceramic coating",
  "detailing-knights": "Detailing Knights homepage advertising waterless mobile detailing in the Toronto area",
};

/** The site screenshot for an overview, or its cover image when there is none. */
export function overviewImage(slug: string, fallbackAlt: string) {
  const alt = OVERVIEW_THUMBNAILS[slug];
  return alt
    ? { src: `/assets/case-studies/${slug}-site-thumbnail.webp`, alt }
    : { src: caseOverviewCover(slug), alt: fallbackAlt };
}

const ECOVERDE = CASE_STUDIES[0];

export const FEATURED_PROJECTS: readonly FeaturedProject[] = [
  {
    name: ECOVERDE.client,
    category: "Mobile car detailing, West London",
    cover: "/assets/case-studies/ecoverde-site-thumbnail.webp",
    alt: "Ecoverde homepage with mobile valeting services and booking options",
    photo: { src: "/assets/case-studies/ecoverde-card.webp", alt: "A vehicle being foam washed by Ecoverde" },
    summary: "Local SEO and AI visibility work for an eco-friendly mobile valeting service in West London.",
    highlights: ECOVERDE.highlights.slice(0, 3).map(({ after, label }) => ({ value: after, label })),
    website: ECOVERDE.website,
    href: `/case-studies/${ECOVERDE.slug}`,
  },
  {
    name: "Elite Septic Service",
    category: "Septic service, East Texas",
    cover: "/assets/case-studies/elite-site-thumbnail.webp",
    alt: "Elite Septic Service homepage with a free estimate form",
    photo: {
      src: "/assets/case-studies/elite-card.webp",
      alt: "Elite Septic Service technician working on a septic system",
    },
    summary:
      "How a service website and Google Business Profile help East Texas homeowners find and call a septic company.",
    highlights: [...ELITE_SEPTIC_METRICS],
    website: ELITE_SEPTIC_WEBSITE,
    href: ELITE_SEPTIC_PATH,
  },
];

const overview = (slug: string): Project => {
  const o = CASE_OVERVIEWS.find((item) => item.slug === slug)!;
  const image = overviewImage(slug, o.alt);
  return {
    name: o.name,
    category: o.category,
    cover: image.src,
    alt: image.alt,
    summary: o.summary,
    website: o.website,
    href: caseOverviewPath(slug),
  };
};

/** Short website overviews, in the order they are shown. */
export const OVERVIEW_PROJECTS: readonly Project[] = [
  overview("detailing-knights"),
  overview("legacy-of-the-heart"),
  overview("a2-auto-care"),
  {
    name: "Wolfpixel",
    category: "Design Agency",
    cover: "/assets/case-studies/wolfpixel-site-thumbnail.webp",
    alt: "Wolfpixel homepage introducing its product and brand design services",
    summary:
      "A design agency for SaaS companies and startups, with a portfolio spanning product design, branding and websites.",
    website: "https://www.wolfpixel.agency/",
    href: "/case-studies/wolfpixel",
  },
  overview("deborah-j-birdoes-designs"),
  overview("aidfast"),
  overview("shopilier"),
];
