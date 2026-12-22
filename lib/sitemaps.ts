import { CASE_OVERVIEWS, caseOverviewCover, caseOverviewPath } from "./case-overviews";
import { CASE_STUDIES } from "./case-studies";
import { ELITE_SEPTIC_PATH } from "./elite-septic";
import { GLOBAL_COUNTRIES, slugifyPlace } from "./global-locations";
import { ALL_INDUSTRIES } from "./industries";
import { INDEX_CASE_OVERVIEWS, INDEX_WOLFPIXEL_OVERVIEW, isIndexedIndustry } from "./index-policy";
import { POSTS } from "./posts";
import { ALL_SERVICES } from "./services";
import { PROFILE_IMAGE, SITE_URL } from "./site";
import { TOOLS, TOOLS_PATH, toolPath } from "./tools";

/** Bump when site-wide page content changes. */
const SITE_UPDATED = "2026-12-22";

export type SitemapEntry = { path: string; lastmod: string; images?: string[] };

const PORTRAIT = `${SITE_URL}${PROFILE_IMAGE.url}`;
const PROFILE_UPDATED = "2026-12-19";

const at = (lastmod: string, paths: string[]): SitemapEntry[] => paths.map((path) => ({ path, lastmod }));

/** Only pages that answer 200 and may be indexed. */
const PAGES: SitemapEntry[] = [
  { path: "/", lastmod: SITE_UPDATED, images: [PORTRAIT] },
  { path: "/about", lastmod: PROFILE_UPDATED, images: [PORTRAIT] },
  ...at(SITE_UPDATED, ["/contact", "/industries", "/locations", "/case-studies", "/blog", "/seo-services"]),
  ...at(SITE_UPDATED, ALL_SERVICES.map((s) => s.href)),
  ...at(SITE_UPDATED, [TOOLS_PATH, ...TOOLS.map((t) => toolPath(t.slug))]),
  ...at(PROFILE_UPDATED, [
    "/privacy-policy",
    "/terms",
    "/cookie-policy",
    "/refund-policy",
    "/disclaimer",
    "/editorial-policy",
    "/accessibility",
  ]),
  ...at(
    PROFILE_UPDATED,
    ALL_INDUSTRIES.filter((i) => isIndexedIndustry(i.category)).map((i) => `/industries/${i.slug}`),
  ),
  ...at(
    SITE_UPDATED,
    GLOBAL_COUNTRIES.flatMap(({ slug, cities }) => [
      `/locations/countries/${slug}`,
      ...cities.map((city) => `/locations/countries/${slug}/${slugifyPlace(city)}`),
    ]),
  ),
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
  ...POSTS.map((p) => ({
    path: `/blog/${p.slug}`,
    lastmod: p.updated ?? p.date,
    images: [SITE_URL + p.cover.url, `${SITE_URL}/assets/blog/${p.slug}-diagram.webp`],
  })),
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const iso = (d: string) => `${d}T09:00:00+00:00`;
const HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n';

function xml(body: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=600",
      "X-Robots-Tag": "noindex, follow",
    },
  });
}

/** The site's one sitemap: every indexable page plus the articles published from the dashboard. */
export function sitemap(published: SitemapEntry[] = []) {
  const urls = [...PAGES, ...published]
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
