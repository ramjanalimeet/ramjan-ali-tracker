import type { GlobalCityGuide } from "../cities/deep-types";
import { LONDON } from "./london";

/** City-specific content for each city page, keyed "<country-slug>/<city-slug>". */
const CITY_GUIDES: Record<string, GlobalCityGuide> = { ...LONDON };

export const getCityGuide = (countrySlug: string, citySlug: string): GlobalCityGuide | undefined =>
  CITY_GUIDES[`${countrySlug}/${citySlug}`];
