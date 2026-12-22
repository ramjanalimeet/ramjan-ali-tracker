import { CASE_OVERVIEWS, caseOverviewCover, caseOverviewPath } from "./case-overviews";
import { CASE_STUDIES } from "./case-studies";
import { ELITE_SEPTIC_PATH } from "./elite-septic";
import { CITIES } from "./cities";
import { GLOBAL_COUNTRIES, slugifyPlace } from "./global-locations";
import { ALL_INDUSTRIES } from "./industries";
import { INDEX_CASE_OVERVIEWS, INDEX_WOLFPIXEL_OVERVIEW, isIndexedCity, isIndexedCountry, isIndexedIndustry } from "./index-policy";
import { POSTS } from "./posts";
import { ALL_SERVICES } from "./services";
import { PROFILE_IMAGE, SITE_URL } from "./site";

/** Bump when site-wide page content changes. */
const SITE_UPDATED = "2026-12-19";
const INDUSTRY_UPDATED = "2026-12-19";
const LOCATION_UPDATED = "2026-12-19";

type Entry = { path: string; lastmod: string; images?: string[] };
export type SitemapName = "page" | "service" | "industry" | "location" | "post" | "case-study";

const PORTRAIT = `${SITE_URL}${PROFILE_IMAGE.url}`;
const PROFILE_UPDATED = "2026-12-19";

const SITEMAPS: Record<SitemapName, () => Entry[]> = {
  page: () =>
    [
      { path: "/", lastmod: PROFILE_UPDATED, images: [PORTRAIT] },
      { path: "/about", lastmod: PROFILE_UPDATED, images: [PORTRAIT] },
      { path: "/contact" },
      { path: "/industries" },
      { path: "/locations", lastmod: LOCATION_UPDATED },
      { path: "/case-studies" },
      { path: "/blog" },
      { path: "/privacy-policy" },
      { path: "/terms" },
      { path: "/cookie-policy" },
      { path: "/refund-policy" },
      { path: "/disclaimer" },
      { path: "/editorial-policy" },
      { path: "/accessibility" },
    ].map((e): Entry => ({ ...e, lastmod: e.lastmod ?? (e.path === "/locations" ? LOCATION_UPDATED : SITE_UPDATED) })),
  service: () => [
    { path: "/seo-services", lastmod: SITE_UPDATED },
    ...ALL_SERVICES.map((s) => ({ path: s.href, lastmod: SITE_UPDATED })),
  ],
  industry: () =>
    ALL_INDUSTRIES.filter((i) => isIndexedIndustry(i.slug, i.category)).map((i) => ({ path: `/industries/${i.slug}`, lastmod: INDUSTRY_UPDATED })),
  location: () => [
    ...CITIES.map((c) => ({ path: `/locations/${c.slug}`, lastmod: LOCATION_UPDATED })),
    ...GLOBAL_COUNTRIES.flatMap((country) => [
      ...(isIndexedCountry(country.slug) ? [{ path: `/locations/countries/${country.slug}`, lastmod: LOCATION_UPDATED }] : []),
      ...country.cities
        .filter((city) => isIndexedCity(country.slug, slugifyPlace(city)))
        .map((city) => ({
          path: `/locations/countries/${country.slug}/${slugifyPlace(city)}`,
          lastmod: LOCATION_UPDATED,
        })),
    ]),
  ],
  post: () =>
    POSTS.map((p) => ({
      path: `/blog/${p.slug}`,
      lastmod: p.updated ?? p.date,
      images: [SITE_URL + p.cover.url, `${SITE_URL}/assets/blog/${p.slug}-diagram.webp`],
    })),
  "case-study": () => [
    ...CASE_STUDIES.map((c) => ({
      path: `/case-studies/${c.slug}`,
      lastmod: c.published,
      images: [`${SITE_URL}${c.image}`],
    })),
    { path: ELITE_SEPTIC_PATH, lastmod: "2026-12-22" },
    ...(INDEX_WOLFPIXEL_OVERVIEW
      ? [{ path: "/case-studies/wolfpixel", lastmod: "2026-11-24", images: [`${SITE_URL}/assets/case-studies/wolfpixel-card.webp`] }]
      : []),
    ...(INDEX_CASE_OVERVIEWS ? CASE_OVERVIEWS : []).map(({ slug }) => ({
      path: caseOverviewPath(slug),
      lastmod: "2026-11-24",
      images: [SITE_URL + caseOverviewCover(slug)],
    })),
  ],
};

const ORDER: SitemapName[] = ["page", "service", "industry", "location", "case-study", "post"];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const iso = (d: string) => `${d}T09:00:00+00:00`;
const HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n';

function xml(body: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "noindex, follow",
    },
  });
}

/** Sub-sitemaps that have at least one URL. */
const active = () => ORDER.filter((n) => SITEMAPS[n]().length > 0);
const newest = (entries: Entry[]) =>
  entries
    .map((e) => e.lastmod)
    .sort()
    .at(-1) ?? SITE_UPDATED;

export function sitemapIndex() {
  const items = active()
    .map(
      (n) =>
        `  <sitemap>\n    <loc>${SITE_URL}/${n}-sitemap.xml</loc>\n    <lastmod>${iso(newest(SITEMAPS[n]()))}</lastmod>\n  </sitemap>`,
    )
    .join("\n");
  return xml(`${HEAD}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`);
}

export function sitemap(name: SitemapName, additional: Entry[] = []) {
  const urls = [...SITEMAPS[name](), ...additional]
    .map((e) => {
      const images = (e.images ?? []).map(
        (src) => `\n    <image:image><image:loc>${esc(src)}</image:loc></image:image>`,
      );
      return `  <url>\n    <loc>${esc(SITE_URL + (e.path === "/" ? "/" : e.path))}</loc>\n    <lastmod>${iso(e.lastmod)}</lastmod>${images.join("")}\n  </url>`;
    })
    .join("\n");
  return xml(
    `${HEAD}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`,
  );
}
