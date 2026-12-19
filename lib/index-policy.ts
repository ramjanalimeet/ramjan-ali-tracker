import { EXPANDED_INDUSTRIES } from "./industries/expansion";
import type { CategoryId } from "./industries/types";

/**
 * Which programmatic pages search engines may index.
 *
 * Pages outside these lists still render for visitors and keep their internal
 * links, but carry `noindex, follow` and stay out of the XML sitemaps. That keeps
 * near-template pages (city × service, off-niche industries, short portfolio
 * notes) from being read as doorway or scaled content, without changing URLs.
 */

/**
 * City pages under /locations/countries/<country>/<city> that may be indexed.
 * Add a city only when there is real proof there: a client, a case study or
 * results you can show. Format: "<country-slug>/<city-slug>".
 */
export const INDEXED_CITY_PAGES: readonly string[] = [
  // Ecoverde Valeting case study, West London.
  "united-kingdom/london",
];

export const isIndexedCity = (countrySlug: string, citySlug: string) =>
  INDEXED_CITY_PAGES.includes(`${countrySlug}/${citySlug}`);

/** Industry categories outside the home services focus; their pages are not indexed. */
export const NOINDEX_INDUSTRY_CATEGORIES: readonly CategoryId[] = [
  "medical",
  "professional",
  "automotive",
  "hospitality",
  "personal",
];

export const isIndexedIndustryCategory = (category: CategoryId) => !NOINDEX_INDUSTRY_CATEGORIES.includes(category);

/**
 * The adjacent trades in lib/industries/expansion.ts are built from one short
 * template and share about 40% of their wording, so they are not indexed.
 * Write a trade a full, hand-made page before removing it from this set.
 */
const TEMPLATE_INDUSTRY_SLUGS = new Set(EXPANDED_INDUSTRIES.map((i) => i.slug));

export const isIndexedIndustry = (slug: string, category: CategoryId) =>
  isIndexedIndustryCategory(category) && !TEMPLATE_INDUSTRY_SLUGS.has(slug);

/**
 * Country hubs under /locations/countries/<country> that may be indexed: the
 * English-speaking home-service markets the site is written for. The others
 * stay live for visitors but are noindex, because they share much of their text.
 */
export const INDEXED_COUNTRY_PAGES: readonly string[] = [
  "united-states",
  "united-kingdom",
  "canada",
  "australia",
  "ireland",
  "new-zealand",
];

export const isIndexedCountry = (countrySlug: string) => INDEXED_COUNTRY_PAGES.includes(countrySlug);

/** Short portfolio overviews (under ~150 words) are not indexed until they become full case studies. */
export const INDEX_CASE_OVERVIEWS = false;
export const INDEX_WOLFPIXEL_OVERVIEW = false;
