import { Globe, type GlobePin } from "@/components/Globe";
import { CITIES } from "@/lib/cities";
import { CITY_COORDS } from "@/lib/cities/coords";

const PINS: GlobePin[] = CITIES.map((c) => ({
  name: c.name,
  href: `/locations/${c.slug}`,
  lng: CITY_COORDS[c.slug][0],
  lat: CITY_COORDS[c.slug][1],
}));

const COUNTRIES = new Set(CITIES.map((c) => c.country)).size;
const LABEL =
  COUNTRIES === 1 ? `${PINS.length} cities across the ${CITIES[0].country}` : `${PINS.length} cities in ${COUNTRIES} countries`;

/**
 * The globe with a pin on every city page. Renders nothing while no city pages are
 * active (ACTIVE_GROUPS in lib/cities is empty), instead of an empty globe labelled
 * "0 cities".
 */
export function ServedGlobe() {
  if (PINS.length === 0) return null;
  return <Globe pins={PINS} label={LABEL} />;
}
