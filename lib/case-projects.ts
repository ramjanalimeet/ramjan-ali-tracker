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
  highlights: readonly { value: string; label: string }[];
  website: string;
  href: string;
  detailLabel: string;
  /** A real photo of the client's work, shown at the top of a full case study. */
  photo?: { src: string; alt: string };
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

/** Every project on the case studies page, full case studies first. */
export const PROJECTS: readonly Project[] = [
  {
    name: ECOVERDE.client,
    category: "Car Detailing (UK)",
    cover: "/assets/case-studies/ecoverde-site-thumbnail.webp",
    alt: "Ecoverde homepage with mobile valeting services and booking options",
    photo: { src: "/assets/case-studies/ecoverde-card.webp", alt: "A vehicle being foam washed by Ecoverde" },
    summary: "Local SEO and AI visibility work for an eco-friendly mobile valeting service in West London.",
    highlights: ECOVERDE.highlights.slice(0, 3).map(({ after, label }) => ({ value: after, label })),
    website: ECOVERDE.website,
    href: `/case-studies/${ECOVERDE.slug}`,
    detailLabel: "Read case study",
  },
  {
    name: "Elite Septic Service",
    category: "Septic Service (USA)",
    cover: "/assets/case-studies/elite-site-thumbnail.webp",
    alt: "Elite Septic Service homepage with a free estimate form",
    summary:
      "How a service website and Google Business Profile help East Texas homeowners find and call a septic company.",
    highlights: ELITE_SEPTIC_METRICS,
    website: ELITE_SEPTIC_WEBSITE,
    href: ELITE_SEPTIC_PATH,
    detailLabel: "Read case study",
  },
  {
    name: "Wolfpixel",
    category: "Design Agency",
    cover: "/assets/case-studies/wolfpixel-site-thumbnail.webp",
    alt: "Wolfpixel homepage introducing its product and brand design services",
    summary:
      "A design agency for SaaS companies and startups, with a portfolio spanning product design, branding and websites.",
    highlights: [
      { value: "Product", label: "Digital design" },
      { value: "Brand", label: "Visual identity" },
      { value: "Web", label: "Site design" },
    ],
    website: "https://www.wolfpixel.agency/",
    href: "/case-studies/wolfpixel",
    detailLabel: "Read overview",
  },
  ...CASE_OVERVIEWS.map((o) => {
    const image = overviewImage(o.slug, o.alt);
    return {
      name: o.name,
      category: o.category,
      cover: image.src,
      alt: image.alt,
      summary: o.summary,
      highlights: [],
      website: o.website,
      href: caseOverviewPath(o.slug),
      detailLabel: "Read overview",
    };
  }),
];
