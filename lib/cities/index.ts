import { CITIES as ALL_CITIES, CITY_GROUPS as ALL_GROUPS } from "./data";

export type { City, CityGroup, TradeKey } from "./types";

/**
 * Markets that get city pages. Cities in other groups stay in data.ts so they can
 * be switched back on, but they are not built, and next.config.ts redirects their
 * old URLs to /locations.
 */
export const ACTIVE_GROUPS: string[] = [];

export const CITIES = ALL_CITIES.filter((c) => ACTIVE_GROUPS.includes(c.group));
export const CITY_GROUPS = ALL_GROUPS.filter((g) => ACTIVE_GROUPS.includes(g.slug));
export const RETIRED_CITIES = ALL_CITIES.filter((c) => !ACTIVE_GROUPS.includes(c.group)).map(({ slug, country }) => ({
  slug,
  country,
}));
export const RETIRED_CITY_SLUGS = RETIRED_CITIES.map((c) => c.slug);

export const getCity = (slug: string) => CITIES.find((c) => c.slug === slug);
export const citiesIn = (group: string) => CITIES.filter((c) => c.group === group);
export const groupOf = (slug: string) => CITY_GROUPS.find((g) => g.slug === slug);
