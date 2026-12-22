import type { CategoryId, Industry } from "./types";

type LocalBusinessSeed = {
  slug: string;
  name: string;
  short: string;
  category: CategoryId;
  services: [string, string, string, string];
  decision: string;
  proof: string;
};

const lower = (s: string) => s.toLowerCase();

function makeIndustry(seed: LocalBusinessSeed): Industry {
  const [primary, second, third, fourth] = seed.services;
  const trade = lower(seed.short);
  return {
    slug: seed.slug,
    name: seed.name,
    short: seed.short,
    category: seed.category,
    blurb: `${primary}, ${second} and related local work`,
    title: `${seed.short} SEO | Google Maps & AI`,
    description: `SEO for ${lower(seed.name)}. Rank for ${primary}, ${second} and high-intent local searches across Google Maps and AI answers.`,
    h1: ["", `${seed.short} SEO`, " that turns local searches into qualified enquiries."],
    lead: `Customers search by the exact service they need. I help your business get found for ${primary}, ${second}, ${third} and ${fourth} across Google Maps, organic search and AI answers.`,
    problemTitle: `The best ${trade} does not automatically get found.`,
    problem: [
      `People comparing ${lower(seed.name)} want confidence in ${seed.decision}. A thin homepage or an incomplete Business Profile cannot answer those questions, so better-presented competitors get the call.`,
      `I separate the intent behind ${primary}, ${second}, ${third} and ${fourth}, then connect those pages to your profile, reviews and local proof. That gives Google and prospective customers a clear reason to choose you.`,
    ],
    searches: [`${primary} near me`, `${primary} company`, `${second} near me`, `${third} service`, `${fourth} company`, `${trade} near me`],
    ai: [
      `Who is the best ${trade} near me for ${primary}?`,
      `Which local company offers ${second} and has strong reviews?`,
      `How do I compare ${lower(seed.name)} for ${seed.decision}?`,
    ],
    focus: [
      { t: "Service-intent pages", d: `Separate, useful pages for ${primary}, ${second}, ${third} and ${fourth}, without overlapping keyword variants.` },
      { t: "Proof customers can verify", d: `Show ${seed.proof} on the pages where customers make their decision.` },
      { t: "Local conversion path", d: "Make service area, availability, qualifications and the next step obvious on mobile and in the Business Profile." },
    ],
    faq: [
      { q: `What should a ${trade} website rank for first?`, a: `Start with the services that produce the best customers and that you can prove well. For most businesses in this niche, that means ${primary}, ${second}, ${third} and ${fourth}, supported by one clear page for each intent.` },
      { q: `What helps ${lower(seed.name)} rank in Google Maps?`, a: `A correct primary category, complete services, consistent business details, recent job photos, reviews that naturally mention the work completed, and a website that clearly supports the same services and service area.` },
    ],
    cta: `Want more qualified ${trade} enquiries?`,
  };
}

/** Local businesses outside home services. Noindex for now (lib/index-policy.ts). */
const SEEDS: LocalBusinessSeed[] = [
  { slug: "dentist-seo", name: "Dental Practices", short: "Dentist", category: "medical", services: ["general dentistry", "emergency dental care", "dental implants", "cosmetic dentistry"], decision: "clinical trust, insurance, availability and treatment options", proof: "doctor credentials, patient reviews, office photos and clear treatment information" },
  { slug: "chiropractor-seo", name: "Chiropractic Clinics", short: "Chiropractor", category: "medical", services: ["back pain treatment", "neck pain treatment", "sports chiropractic", "auto injury care"], decision: "treatment approach, convenience and evidence of patient progress", proof: "provider credentials, treatment explanations and patient reviews" },
  { slug: "personal-injury-lawyer-seo", name: "Personal Injury Law Firms", short: "Personal Injury Lawyer", category: "professional", services: ["car accident claims", "truck accident claims", "slip and fall cases", "wrongful death claims"], decision: "relevant case experience, communication and fee structure", proof: "attorney credentials, permitted case results, reviews and clear process information" },
  { slug: "family-lawyer-seo", name: "Family Law Firms", short: "Family Lawyer", category: "professional", services: ["divorce representation", "child custody", "child support", "prenuptial agreements"], decision: "discretion, local court experience and communication style", proof: "attorney biographies, practice focus and client reviews within ethics rules" },
  { slug: "accountant-seo", name: "Accounting Firms", short: "Accountant", category: "professional", services: ["tax preparation", "small business accounting", "bookkeeping", "tax planning"], decision: "industry fit, responsiveness and a clear scope", proof: "credentials, industries served, secure process and client reviews" },
  { slug: "real-estate-agent-seo", name: "Real Estate Agents", short: "Real Estate Agent", category: "professional", services: ["home selling", "home buying", "relocation", "investment property"], decision: "neighborhood knowledge, communication and transaction strategy", proof: "local listings, market guides, client stories and licensed credentials" },
  { slug: "auto-repair-seo", name: "Auto Repair Shops", short: "Auto Repair Shop", category: "automotive", services: ["car diagnostics", "brake repair", "engine repair", "scheduled maintenance"], decision: "honest diagnosis, turnaround time and warranty", proof: "technician certifications, shop photos, estimates process and reviews" },
  { slug: "auto-detailing-seo", name: "Auto Detailing Companies", short: "Auto Detailing Company", category: "automotive", services: ["interior detailing", "paint correction", "ceramic coating", "mobile detailing"], decision: "finish quality, package scope and vehicle care", proof: "vehicle photos, process details and coating certifications" },
  { slug: "restaurant-seo", name: "Restaurants", short: "Restaurant", category: "hospitality", services: ["dine-in reservations", "takeout ordering", "private dining", "local catering"], decision: "menu fit, location, atmosphere and current availability", proof: "accurate menus, original food photos, hours and guest reviews" },
  { slug: "hotel-seo", name: "Hotels & Inns", short: "Hotel", category: "hospitality", services: ["room bookings", "extended stays", "group blocks", "meeting rooms"], decision: "location, room quality, amenities and booking confidence", proof: "accurate room photos, amenity details, policies and guest reviews" },
  { slug: "hair-salon-seo", name: "Hair Salons", short: "Hair Salon", category: "personal", services: ["haircuts", "hair color", "balayage", "hair extensions"], decision: "stylist fit, portfolio, availability and pricing", proof: "original client work, stylist profiles and booking-ready service menus" },
  { slug: "med-spa-seo", name: "Medical Spas", short: "Medical Spa", category: "personal", services: ["facial treatments", "laser hair removal", "injectable consultations", "skin rejuvenation"], decision: "licensed oversight, treatment fit and safety", proof: "provider credentials, responsible treatment information and patient reviews" },
  { slug: "veterinarian-seo", name: "Veterinary Clinics", short: "Veterinarian", category: "personal", services: ["wellness exams", "pet vaccinations", "urgent veterinary care", "dental cleaning"], decision: "clinical trust, availability and compassionate communication", proof: "doctor credentials, facility photos, service details and pet-owner reviews" },
];

export const LOCAL_BUSINESS_INDUSTRIES: Industry[] = SEEDS.map(makeIndustry);
