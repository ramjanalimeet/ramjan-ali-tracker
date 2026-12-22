export type GlobalCountry = {
  slug: string;
  name: string;
  region: "North America" | "Europe" | "Oceania";
  market: string;
  platforms: string[];
  sectors: string[];
  /** Used in the example searches on the country page. */
  mainCity: string;
  /** Cities with their own page. Add one only with a real client or case study there. */
  cities: string[];
};

/**
 * The English-speaking markets the site is written for. Other countries, and every city
 * without a client, were removed on Dec 22 2026; next.config.ts redirects their old URLs.
 */
export const GLOBAL_COUNTRIES: GlobalCountry[] = [
  {
    slug: "united-states",
    name: "United States",
    region: "North America",
    market: "State, metro and neighbourhood intent all influence how customers compare nearby businesses.",
    platforms: ["Google Business Profile", "Apple Business Connect", "Bing Places", "Yelp"],
    sectors: ["home services", "dental and healthcare", "legal services", "restaurants"],
    mainCity: "New York City",
    cities: [],
  },
  {
    slug: "canada",
    name: "Canada",
    region: "North America",
    market: "Province, city and neighbourhood searches need locally relevant pages, consistent listings and Canadian spelling.",
    platforms: ["Google Business Profile", "Apple Business Connect", "Bing Places", "YellowPages.ca"],
    sectors: ["home services", "clinics", "law firms", "automotive businesses"],
    mainCity: "Toronto",
    cities: [],
  },
  {
    slug: "united-kingdom",
    name: "United Kingdom",
    region: "Europe",
    market: "Postcode coverage, town-level relevance and trusted UK citations shape local organic and map visibility.",
    platforms: ["Google Business Profile", "Apple Business Connect", "Bing Places", "Yell"],
    sectors: ["trade businesses", "dentists", "solicitors", "hospitality"],
    mainCity: "London",
    cities: ["London"],
  },
  {
    slug: "ireland",
    name: "Ireland",
    region: "Europe",
    market: "County, city and nearby-town relevance matters in a market where local trust and reviews strongly shape enquiries.",
    platforms: ["Google Business Profile", "Apple Business Connect", "Bing Places", "Golden Pages"],
    sectors: ["trades", "healthcare", "professional services", "hospitality"],
    mainCity: "Dublin",
    cities: [],
  },
  {
    slug: "australia",
    name: "Australia",
    region: "Oceania",
    market: "Suburb-level search intent and large service areas make location architecture and map-grid tracking especially important.",
    platforms: ["Google Business Profile", "Apple Business Connect", "Bing Places", "Yellow Pages Australia"],
    sectors: ["tradies", "healthcare", "legal services", "hospitality"],
    mainCity: "Sydney",
    cities: [],
  },
  {
    slug: "new-zealand",
    name: "New Zealand",
    region: "Oceania",
    market: "City, suburb and regional service searches reward genuine local detail and consistent business information.",
    platforms: ["Google Business Profile", "Apple Business Connect", "Bing Places", "Yellow NZ"],
    sectors: ["trades", "healthcare", "professional services", "hospitality"],
    mainCity: "Auckland",
    cities: [],
  },
];

/** The country name after "in", e.g. "the United States". */
export const inCountry = (name: string) => (name.startsWith("United ") ? `the ${name}` : name);

export const slugifyPlace = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const getGlobalCountry = (slug: string) => GLOBAL_COUNTRIES.find((country) => country.slug === slug);
export const getGlobalCity = (countrySlug: string, citySlug: string) => {
  const country = getGlobalCountry(countrySlug);
  if (!country) return undefined;
  const city = country.cities.find((name) => slugifyPlace(name) === citySlug);
  return city ? { country, city, index: country.cities.indexOf(city) } : undefined;
};
