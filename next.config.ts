import type { NextConfig } from "next";
import { RETIRED_CITIES } from "./lib/cities";
import { GLOBAL_COUNTRIES, slugifyPlace } from "./lib/global-locations";
import { RETIRED_INDUSTRIES } from "./lib/retired-pages";

const RETIRED_CASE_STUDIES = [
  "electrician-ai",
  "hvac-seasonal",
  "landscaping-links",
  "pest-technical",
  "plumbing-onpage",
  "restoration-audit",
  "roofing-storm",
  "septic-area",
];

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const countryHub = (country: string) => {
  const slug = slugifyPlace(country);
  return GLOBAL_COUNTRIES.some((c) => c.slug === slug) ? `/locations/countries/${slug}` : "/locations";
};

const PRIVATE_ROBOTS_HEADER = { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" };

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/admin/:path*", headers: [PRIVATE_ROBOTS_HEADER] },
      { source: "/api/:path*", headers: [PRIVATE_ROBOTS_HEADER] },
      {
        source: "/robots.txt",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400" }],
      },
    ];
  },
  // Retired pages from before the Local SEO & AI search repositioning.
  async redirects() {
    return [
      // The share card is a static file now (scripts/og-image.tsx).
      { source: "/opengraph-image", destination: "/assets/og-image.png", permanent: true },
      { source: "/free-seo-audit", destination: "/?book", permanent: true },
      // Prices are no longer published; visitors ask for a custom quote instead.
      { source: "/pricing", destination: "/contact", permanent: true },
      // Booking is a popup on every page now; /book-a-call opens it on the home page.
      { source: "/book-a-call", destination: "/?book", permanent: true },
      // Core services moved under /seo-services with the rest of the service pages.
      { source: "/local-seo", destination: "/seo-services/local-seo", permanent: true },
      { source: "/ai-search", destination: "/seo-services/ai-visibility", permanent: true },
      { source: "/ai-visibility", destination: "/seo-services/ai-visibility", permanent: true },
      { source: "/seo-services/ai-search", destination: "/seo-services/ai-visibility", permanent: true },
      { source: "/seo-services/content-seo", destination: "/seo-services/local-seo", permanent: true },
      // Services dropped when the site narrowed to Local SEO & AI search.
      { source: "/seo-services/ecommerce-seo", destination: "/seo-services", permanent: true },
      { source: "/seo-services/saas-seo", destination: "/seo-services", permanent: true },
      { source: "/seo-services/shopify-seo", destination: "/seo-services", permanent: true },
      { source: "/seo-services/geo-ai-visibility", destination: "/seo-services/ai-visibility", permanent: true },
      // Region pages from the first (static) site now live as country hubs.
      { source: "/locations/usa", destination: "/locations/countries/united-states", permanent: true },
      { source: "/locations/uk", destination: "/locations/countries/united-kingdom", permanent: true },
      { source: "/locations/canada", destination: "/locations/countries/canada", permanent: true },
      { source: "/locations/australia", destination: "/locations/countries/australia", permanent: true },
      { source: "/locations/middle-east", destination: "/locations", permanent: true },
      // Sample case studies that were replaced by real client work.
      ...RETIRED_CASE_STUDIES.map((slug) => ({ source: `/case-studies/${slug}`, destination: "/case-studies", permanent: true })),
      { source: "/locations/texas", destination: "/locations", permanent: true },
      { source: "/locations/florida", destination: "/locations", permanent: true },
      { source: "/locations/georgia", destination: "/locations", permanent: true },
      { source: "/locations/arizona", destination: "/locations", permanent: true },
      { source: "/locations/north-carolina", destination: "/locations", permanent: true },
      // City pages outside ACTIVE_GROUPS (lib/cities) are retired. Each old URL goes to its
      // country hub, the closest live page, and only falls back to /locations without one.
      ...RETIRED_CITIES.map(({ slug, country }) => ({
        source: `/locations/${slug}`,
        destination: countryHub(country),
        permanent: true,
      })),
      { source: "/blog/local-seo", destination: "/blog", permanent: true },
      { source: "/blog/google-maps", destination: "/blog", permanent: true },
      { source: "/blog/technical-seo", destination: "/blog", permanent: true },
      { source: "/blog/content-seo", destination: "/blog", permanent: true },
      { source: "/blog/seo-strategy", destination: "/blog", permanent: true },
      // Industry pages that were close to template copies (lib/retired-pages.ts).
      ...RETIRED_INDUSTRIES.flatMap(({ slug, to }) => [
        { source: `/local-seo/${slug}`, destination: to, permanent: true },
        { source: `/industries/${slug}`, destination: to, permanent: true },
      ]),
      // City pages without a client behind them go to their country, removed countries to /locations.
      ...GLOBAL_COUNTRIES.map(({ slug, cities }) => ({
        source: `/locations/countries/${slug}/:city${cities.length ? `((?!(?:${cities.map(slugifyPlace).join("|")})$)[^/]+)` : ""}`,
        destination: `/locations/countries/${slug}`,
        permanent: true,
      })),
      {
        source: `/locations/countries/:country((?!(?:${GLOBAL_COUNTRIES.map((c) => c.slug).join("|")})(?:/|$))[^/]+)/:city*`,
        destination: "/locations",
        permanent: true,
      },
      { source: "/locations/countries", destination: "/locations", permanent: true },
      // One sitemap since Dec 22 2026; the old per-section files point to it.
      ...["page", "service", "industry", "location", "case-study", "post"].map((name) => ({
        source: `/${name}-sitemap.xml`,
        destination: "/sitemap.xml",
        permanent: true,
      })),
      // Industry pages moved from /local-seo/<slug> to /industries/<slug>.
      { source: "/local-seo/:slug", destination: "/industries/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
