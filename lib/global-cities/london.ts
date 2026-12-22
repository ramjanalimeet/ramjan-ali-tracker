import type { GlobalCityGuide } from "../cities/deep-types";

export const LONDON: Record<string, GlobalCityGuide> = {
  "united-kingdom/london": {
    summary: "Local SEO for London businesses: borough and neighbourhood listings for Hackney, Camden, Croydon and beyond, where every postcode is contested.",
    lead: "In London, nobody searches for \"London\" when they need a plumber or a dentist. They search by borough, neighbourhood or tube station, and the map pack is decided street by street.",
    profile: [
      "London is the UK capital and a set of dozens of local economies stitched together, from the City and Canary Wharf to suburban high streets in outer boroughs. Each area has its own commuters, residents and visitors.",
      "Competition is intense because every category has many providers within a short walk. Winning means precise targeting by neighbourhood and postcode, strong review volume and pages that speak to the specific part of London you serve.",
    ],
    areas: [
      { name: "Westminster", note: "Tourist and office core where restaurants, hotels and clinics fight for visibility." },
      { name: "Shoreditch", note: "Creative and tech hub with dense bars, cafés and co-working demand." },
      { name: "Canary Wharf", note: "Financial district where professionals search for lunch, gyms and services near work." },
      { name: "Croydon", note: "Major south London centre with a large residential catchment and busy high street." },
      { name: "Stratford", note: "Regenerated east London hub with new housing and a large shopping centre." },
    ],
    nearby: ["Watford", "Slough", "Dartford", "Epsom"],
    language: "English dominates, but many communities search in other languages too, such as Bengali in Tower Hamlets, Turkish in north London or Polish in west London.",
    demand: [
      { when: "Summer", what: "Tourist peaks lift restaurants, tours, hotels and attractions in central areas." },
      { when: "Christmas", what: "Festive shopping, parties and pop-ups drive heavy search for venues and gifts." },
      { when: "August bank holiday", what: "Notting Hill Carnival changes footfall, opening hours and food demand in west London." },
    ],
    queries: [
      "emergency plumber Hackney",
      "dentist near Clapham Junction",
      "Turkish restaurant Green Lanes",
      "locksmith Croydon 24 hour",
      "physio Canary Wharf",
    ],
    sectors: ["restaurants and cafés", "dentists and private clinics", "emergency trades"],
    faqs: [
      { q: "Should I target London or my borough?", a: "Your borough and neighbourhood. Google ranks map results mainly on distance and relevance, so pages and reviews that mention Islington, Peckham or your nearest station work far better than a generic London page." },
      { q: "I serve several boroughs. How many pages do I need?", a: "One strong page for each area where you genuinely work, each with real local detail. Avoid thin copies with just the borough name swapped." },
    ],
  },
};
