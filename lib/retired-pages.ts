import { getGlobalCity, getGlobalCountry } from "./global-locations";

/**
 * Pages removed on Dec 22 2026 because they were close to template copies. Their old
 * URLs redirect (next.config.ts), so old links and search results never reach a 404.
 */

/** Industry pages with a close match go there; the rest go to /industries. */
const MOVED: Record<string, string> = {
  "pediatric-dentist-seo": "dentist-seo",
  "orthodontist-seo": "dentist-seo",
  "oral-surgeon-seo": "dentist-seo",
  "auto-body-shop-seo": "auto-repair-seo",
  "tire-shop-seo": "auto-repair-seo",
  "transmission-shop-seo": "auto-repair-seo",
  "mobile-mechanic-seo": "auto-repair-seo",
  "barber-shop-seo": "hair-salon-seo",
  "cafe-seo": "restaurant-seo",
  "catering-company-seo": "restaurant-seo",
  "vacation-rental-cleaning-seo": "house-cleaning-seo",
  "gas-line-contractor-seo": "plumbing-seo",
  "backflow-testing-seo": "plumbing-seo",
  "water-leak-detection-seo": "plumbing-seo",
  "boiler-service-seo": "hvac-seo",
  "geothermal-contractor-seo": "hvac-seo",
  "radiant-heating-seo": "hvac-seo",
  "lighting-contractor-seo": "electrician-seo",
  "low-voltage-contractor-seo": "electrician-seo",
  "epoxy-flooring-seo": "flooring-seo",
  "sod-installation-seo": "lawn-care-seo",
  "sump-pump-seo": "basement-waterproofing-seo",
  "exterior-waterproofing-seo": "basement-waterproofing-seo",
  "upholstery-cleaning-seo": "carpet-cleaning-seo",
  "garden-designer-seo": "landscaping-seo",
  "yard-drainage-seo": "landscaping-seo",
};

const REMOVED = [
  "sheet-metal-contractor-seo",
  "awning-company-seo",
  "commercial-glass-seo",
  "skylight-installer-seo",
  "stucco-contractor-seo",
  "demolition-contractor-seo",
  "storm-shelter-installer-seo",
  "commercial-refrigeration-seo",
  "data-cabling-seo",
  "fire-alarm-contractor-seo",
  "sign-company-seo",
  "intercom-installer-seo",
  "gate-automation-seo",
  "home-battery-installer-seo",
  "tile-contractor-seo",
  "closet-designer-seo",
  "window-treatment-seo",
  "interior-designer-seo",
  "wallpaper-installer-seo",
  "furniture-assembly-seo",
  "home-organizer-seo",
  "commercial-cleaning-seo",
  "janitorial-service-seo",
  "dryer-vent-cleaning-seo",
  "tile-grout-cleaning-seo",
  "biohazard-cleanup-seo",
  "hoarding-cleanup-seo",
  "artificial-turf-seo",
  "outdoor-lighting-seo",
  "pond-contractor-seo",
  "erosion-control-seo",
  "playground-installer-seo",
  "mobile-home-repair-seo",
  "residential-elevator-seo",
  "accessibility-remodeling-seo",
  "radon-mitigation-seo",
  "asbestos-abatement-seo",
  "lead-paint-abatement-seo",
  "portable-toilet-rental-seo",
  "dumpster-rental-seo",
  "physical-therapy-seo",
  "urgent-care-seo",
  "optometrist-seo",
  "criminal-defense-lawyer-seo",
  "immigration-lawyer-seo",
  "estate-planning-lawyer-seo",
  "insurance-agency-seo",
  "towing-company-seo",
  "windshield-repair-seo",
  "bakery-seo",
  "wedding-venue-seo",
  "event-planner-seo",
  "florist-seo",
  "massage-therapy-seo",
  "fitness-studio-seo",
  "dog-groomer-seo",
  "pet-daycare-seo",
];

export const RETIRED_INDUSTRIES: { slug: string; to: string }[] = [
  ...Object.entries(MOVED).map(([slug, to]) => ({ slug, to: `/industries/${to}` })),
  ...REMOVED.map((slug) => ({ slug, to: "/industries" })),
];

/** Where an internal link should point now. Dashboard articles still name some removed pages. */
export function liveHref(href: string) {
  const [path] = href.split(/[?#]/);
  if (path === "/pricing") return "/contact";
  const industry = RETIRED_INDUSTRIES.find((i) => path === `/industries/${i.slug}`);
  if (industry) return industry.to;
  const [, country, city] = path.match(/^\/locations\/countries\/([^/]+)(?:\/([^/]+))?/) ?? [];
  if (!country) return href;
  if (!getGlobalCountry(country)) return "/locations";
  return city && !getGlobalCity(country, city) ? `/locations/countries/${country}` : href;
}
