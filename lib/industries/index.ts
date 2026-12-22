import { CLEANING } from "./cleaning";
import { EXTERIOR } from "./exterior";
import { INTERIOR } from "./interior";
import { CORE_INDUSTRIES } from "./core";
import { LOCAL_BUSINESS_INDUSTRIES } from "./local-businesses";
import { OUTDOOR } from "./outdoor";
import { SPECIALTY } from "./specialty";
import { SYSTEMS } from "./systems";
import type { CategoryId, Industry } from "./types";

export type { CategoryId, Industry } from "./types";

export const CATEGORIES: { id: CategoryId; name: string }[] = [
  { id: "exterior", name: "Roofing & exterior" },
  { id: "mechanical", name: "Plumbing, HVAC & water" },
  { id: "electrical", name: "Electrical & smart home" },
  { id: "interior", name: "Remodeling & interior" },
  { id: "cleaning", name: "Cleaning & restoration" },
  { id: "outdoor", name: "Lawn, landscape & pool" },
  { id: "specialty", name: "Specialty services" },
  { id: "medical", name: "Medical & dental" },
  { id: "professional", name: "Legal & professional" },
  { id: "automotive", name: "Automotive services" },
  { id: "hospitality", name: "Food, events & hospitality" },
  { id: "personal", name: "Personal, fitness & pet care" },
];

const ALL_TRADES: Industry[] = [
  ...CORE_INDUSTRIES,
  ...EXTERIOR,
  ...SYSTEMS,
  ...INTERIOR,
  ...CLEANING,
  ...OUTDOOR,
  ...SPECIALTY,
  ...LOCAL_BUSINESS_INDUSTRIES,
];

/**
 * Every trade has its own useful search intent and therefore its own page.
 * The data files supply a unique title, description, problem, target searches,
 * AI questions, work plan and FAQs for each trade. We deliberately do not
 * generate city × trade combinations or keyword-variant pages.
 */
export const INDUSTRIES: Industry[] = ALL_TRADES;

export type IndustryLink = { slug: string; name: string; blurb: string; category: CategoryId };

/** Every industry page for the hub, sitemap and related links: the main trades first, the general page last. */
export const ALL_INDUSTRIES: IndustryLink[] = [
  ...INDUSTRIES.filter((i) => i.slug !== "home-services-seo"),
  ...INDUSTRIES.filter((i) => i.slug === "home-services-seo"),
].map(({ slug, name, blurb, category }) => ({ slug, name, blurb, category }));

export const TRADE_COUNT = ALL_INDUSTRIES.length;

export const getIndustry = (slug: string) => INDUSTRIES.find((i) => i.slug === slug);
