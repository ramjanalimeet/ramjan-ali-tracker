/**
 * Client testimonials, shown on the home, contact, about and main service pages once at least one
 * real quote is added. The section stays hidden while this list is empty.
 *
 * Only add real quotes, with the client's permission, worded exactly as they
 * gave them. Never write or edit testimonials on a client's behalf.
 *
 * Example:
 *   {
 *     quote: "Calls from Google Maps doubled in four months, and I always know what was done.",
 *     name: "Mike R.",
 *     business: "Owner, Lone Star Plumbing",
 *     location: "McKinney, TX",
 *     source: "https://g.page/r/...",   // optional: where the review was originally posted
 *   },
 */
export type Testimonial = {
  quote: string;
  /** Full name or first name and initial, as the client agreed. */
  name: string;
  /** Role and business, or an anonymous description such as "Roofing company owner". */
  business: string;
  location?: string;
  /** Optional link to the original review (Google, Upwork, Fiverr, LinkedIn). */
  source?: string;
  /** Optional star rating the client gave with this review. */
  rating?: number;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    // Opening sentences of the public Upwork review, word for word.
    quote:
      "Absolutely did a great job! Ramjan provided excellent service! He fixed all my SEO issues, and now my website ranks better. He was clear, helpful, and very professional.",
    name: "Upwork client",
    business: "Technical SEO audit and fixes, April 2025",
    source: "https://www.upwork.com/freelancers/~019f566407000563f8",
    rating: 5,
  },
];

/**
 * The real rating on a public review profile, shown under the hero
 * buttons. Copy the numbers from the profile and link to it. Example:
 *   { rating: 4.9, count: 23, source: "Google", url: "https://g.page/r/..." }
 */
export const REVIEW_SUMMARY: { rating: number; count: number; source: string; url: string } | null = {
  rating: 5,
  count: 1,
  source: "Upwork",
  url: "https://www.upwork.com/freelancers/~019f566407000563f8",
};

/** Real clients, shown as circles under the hero buttons. Use their own photos, with permission. Never use stock photos here. */
export const CLIENT_FACES = [
  { photo: "/assets/clients/damon-malnar.webp", name: "Damon Malnar", alt: "Damon Malnar, Elite Septic" },
  { photo: "/assets/clients/john-muriel.webp", name: "John Muriel", alt: "John Muriel, Ecoverde Valeting Service" },
  { photo: "/assets/clients/ryan-knight.webp", name: "Ryan Knight", alt: "Ryan Knight, Detailing Knights" },
  { photo: "/assets/clients/deborah-birdoes.webp", name: "Deborah Birdoes", alt: "Deborah Birdoes, Legacy of the Heart" },
];
